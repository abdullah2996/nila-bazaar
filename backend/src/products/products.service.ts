import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SafeUser } from '../common/models';
import { Role } from '../common/roles';
import { Product } from '../entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(@InjectRepository(Product) private readonly products: Repository<Product>) {}

  findAll(category?: string) {
    return this.products.find({
      where: category ? { category } : {},
      order: { id: 'ASC' },
    });
  }

  // products that belong to the logged-in seller (admin sees all)
  findMine(user: SafeUser) {
    return this.products.find({
      where: user.role === Role.ADMIN ? {} : { sellerId: user.id },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const product = await this.products.findOneBy({ id });
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  // field checks are done by ValidationPipe + CreateProductDto before we get here
  create(body: CreateProductDto, user: SafeUser) {
    return this.products.save(
      this.products.create({
        sellerId: user.id,
        name: body.name,
        category: body.category,
        city: body.city,
        price: body.price,
        stock: body.stock ?? 1,
        rating: 0,
        description: body.description,
        emoji: body.emoji || '🎁',
      }),
    );
  }

  // a seller can only change their own products, admin can change any
  async update(id: number, body: UpdateProductDto, user: SafeUser) {
    const product = await this.findOne(id);
    this.checkOwner(product, user);
    Object.assign(product, body);
    return this.products.save(product);
  }

  async remove(id: number, user: SafeUser) {
    const product = await this.findOne(id);
    this.checkOwner(product, user);
    await this.products.delete({ id });
    return { message: `Product "${product.name}" deleted` };
  }

  private checkOwner(product: Product, user: SafeUser) {
    if (user.role !== Role.ADMIN && product.sellerId !== user.id) {
      throw new ForbiddenException('You can only change your own products');
    }
  }

  // used by ReviewsService
  async setRating(id: number, rating: number) {
    await this.products.update({ id }, { rating });
  }
}
