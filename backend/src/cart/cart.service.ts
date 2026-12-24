import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from '../entities/cart-item.entity';
import { ProductsService } from '../products/products.service';
import { AddItemDto } from './dto/add-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem) private readonly cartItems: Repository<CartItem>,
    private readonly productsService: ProductsService,
  ) {}

  // cart with product details and totals. coupon is optional.
  async getCart(userId: number, coupon?: string) {
    const rows = await this.cartItems.find({ where: { userId }, order: { id: 'ASC' } });
    const items = rows.map((row) => ({
      productId: row.product.id,
      name: row.product.name,
      category: row.product.category,
      emoji: row.product.emoji,
      price: row.product.price,
      stock: row.product.stock,
      quantity: row.quantity,
      lineTotal: row.product.price * row.quantity,
    }));

    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const couponApplied = !!coupon && coupon.trim().toUpperCase() === 'NILA10';
    const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
    const delivery = subtotal === 0 || subtotal >= 5000 ? 0 : 250; // free above Rs. 5,000

    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal,
      couponApplied,
      discount,
      delivery,
      total: subtotal - discount + delivery,
    };
  }

  async addItem(userId: number, body: AddItemDto) {
    const quantity = body.quantity ?? 1;
    const product = await this.productsService.findOne(body.productId);
    const existing = await this.cartItems.findOneBy({ userId, productId: product.id });

    const newQty = (existing ? existing.quantity : 0) + quantity;
    if (newQty > product.stock) {
      throw new BadRequestException(`Only ${product.stock} in stock`);
    }
    if (newQty > 10) {
      throw new BadRequestException('You can order at most 10 of one product');
    }

    if (existing) {
      await this.cartItems.update({ id: existing.id }, { quantity: newQty });
    } else {
      await this.cartItems.save({ userId, productId: product.id, quantity });
    }
    return this.getCart(userId);
  }

  async updateItem(userId: number, productId: number, body: UpdateItemDto) {
    const item = await this.cartItems.findOneBy({ userId, productId });
    if (!item) {
      throw new NotFoundException('Item is not in the cart');
    }
    if (body.quantity > item.product.stock) {
      throw new BadRequestException(`Only ${item.product.stock} in stock`);
    }
    await this.cartItems.update({ id: item.id }, { quantity: body.quantity });
    return this.getCart(userId);
  }

  async removeItem(userId: number, productId: number) {
    const result = await this.cartItems.delete({ userId, productId });
    if (!result.affected) {
      throw new NotFoundException('Item is not in the cart');
    }
    return this.getCart(userId);
  }

  async clear(userId: number) {
    await this.cartItems.delete({ userId });
    return this.getCart(userId);
  }
}
