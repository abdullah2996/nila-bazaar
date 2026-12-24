import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  sellerId: number; // the user who owns this product

  @Column()
  name: string;

  @Column()
  category: string;

  @Column()
  city: string;

  @Column()
  price: number;

  @Column()
  stock: number;

  @Column({ type: 'double precision', default: 0 })
  rating: number;

  @Column({ type: 'text' })
  description: string;

  @Column({ default: '🎁' })
  emoji: string;
}
