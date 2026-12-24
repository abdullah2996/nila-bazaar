import { Column, Entity, PrimaryColumn } from 'typeorm';

// one row per login. Used for refresh tokens and logout.
@Entity('sessions')
export class Session {
  @PrimaryColumn({ type: 'varchar' })
  id: string;

  @Column()
  userId: number;

  @Column({ type: 'varchar', nullable: true })
  refreshTokenHash: string | null;

  @Column({ type: 'double precision' })
  expiresAt: number;

  @Column({ default: false })
  revoked: boolean;
}
