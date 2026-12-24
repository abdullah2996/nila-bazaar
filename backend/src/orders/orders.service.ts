import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SafeUser } from '../common/models';
import { Role } from '../common/roles';
import { CartItem } from '../entities/cart-item.entity';
import { Order, OrderItem } from '../entities/order.entity';
import { Product } from '../entities/product.entity';
import { CartService } from '../cart/cart.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orders: Repository<Order>,
    private readonly cartService: CartService,
    private readonly dataSource: DataSource,
  ) {}

  // field checks (name, phone, address, payment...) are done by ValidationPipe + CreateOrderDto
  async create(body: CreateOrderDto, user: SafeUser) {
    // an order is always made from the logged-in customer's own cart
    const cart = await this.cartService.getCart(user.id, body.coupon);
    if (cart.items.length === 0) {
      throw new BadRequestException('Your cart is empty');
    }

    // one transaction: if anything fails, nothing is saved
    const saved = await this.dataSource.transaction(async (manager) => {
      for (const item of cart.items) {
        const product = await manager.findOneBy(Product, { id: item.productId });
        if (!product || item.quantity > product.stock) {
          throw new BadRequestException(`Not enough stock for ${item.name}`);
        }
        await manager.decrement(Product, { id: item.productId }, 'stock', item.quantity);
      }

      const order = manager.create(Order, {
        userId: user.id,
        name: body.name,
        phone: body.phone,
        address: body.address,
        city: body.city,
        zip: body.zip ?? null,
        payment: body.payment,
        subtotal: cart.subtotal,
        discount: cart.discount,
        delivery: cart.delivery,
        total: cart.total,
        status: 'Placed',
        createdAt: new Date(),
        items: cart.items.map((i) =>
          manager.create(OrderItem, {
            productId: i.productId,
            name: i.name,
            emoji: i.emoji,
            price: i.price,
            quantity: i.quantity,
          }),
        ),
      });
      const result = await manager.save(order);
      await manager.delete(CartItem, { userId: user.id });
      return result;
    });

    return this.findOne(saved.id, user);
  }

  // admin sees all orders, a customer sees only their own
  findAll(user: SafeUser) {
    return this.orders.find({
      where: user.role === Role.ADMIN ? {} : { userId: user.id },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number, user: SafeUser) {
    const order = await this.orders.findOneBy({ id });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    if (user.role !== Role.ADMIN && order.userId !== user.id) {
      throw new ForbiddenException('This is not your order');
    }
    return order;
  }
}
