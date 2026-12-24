import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, Relation } from 'typeorm';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  order: Relation<Order>;

  // a copy of the product details at the time of the order
  @Column()
  productId: number;

  @Column()
  name: string;

  @Column()
  emoji: string;

  @Column()
  price: number;

  @Column()
  quantity: number;
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column()
  address: string;

  @Column()
  city: string;

  @Column({ type: 'varchar', nullable: true })
  zip: string | null;

  @Column()
  payment: string;

  @Column()
  subtotal: number;

  @Column()
  discount: number;

  @Column()
  delivery: number;

  @Column()
  total: number;

  @Column({ default: 'Placed' })
  status: string;

  @Column({ type: 'timestamptz' })
  createdAt: Date;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true, eager: true })
  items: OrderItem[];
}
