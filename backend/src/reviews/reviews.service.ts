import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SafeUser } from '../common/models';
import { Review } from '../entities/review.entity';
import { ProductsService } from '../products/products.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review) private readonly reviews: Repository<Review>,
    private readonly productsService: ProductsService,
  ) {}

  // what the API sends back for one review
  private toView(r: Review) {
    return {
      id: r.id,
      productId: r.productId,
      productName: r.product?.name,
      userName: r.userName,
      rating: r.rating,
      comment: r.comment,
      date: r.createdAt,
    };
  }

  async findAll(productId?: number) {
    const list = await this.reviews.find({
      where: productId ? { productId } : {},
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    return list.map((r) => this.toView(r));
  }

  // average + count + star breakdown for the rating box on the reviews page
  async summary() {
    const all = await this.reviews.find();
    const count = all.length;
    const average = count ? Math.round((all.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    all.forEach((r) => breakdown[r.rating]++);
    return { count, average, breakdown };
  }

  // field checks (rating 1-5, comment length) are done by ValidationPipe + CreateReviewDto
  async create(body: CreateReviewDto, user: SafeUser) {
    const product = await this.productsService.findOne(body.productId);

    const saved = await this.reviews.save(
      this.reviews.create({
        productId: product.id,
        userId: user.id,
        userName: user.name, // taken from the logged-in user
        rating: body.rating,
        comment: body.comment,
        createdAt: new Date(),
      }),
    );

    // keep the product rating in sync with its reviews
    const row = await this.reviews
      .createQueryBuilder('r')
      .select('AVG(r.rating)', 'avg')
      .where('r.productId = :id', { id: product.id })
      .getRawOne();
    await this.productsService.setRating(product.id, Math.round(Number(row.avg) * 10) / 10);

    const full = await this.reviews.findOneBy({ id: saved.id });
    return this.toView(full);
  }
}
