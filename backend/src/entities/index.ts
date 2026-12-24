import { User } from './user.entity';
import { Session } from './session.entity';
import { Product } from './product.entity';
import { CartItem } from './cart-item.entity';
import { Order, OrderItem } from './order.entity';
import { Review } from './review.entity';

export { User, Session, Product, CartItem, Order, OrderItem, Review };
export const allEntities = [User, Session, Product, CartItem, Order, OrderItem, Review];
