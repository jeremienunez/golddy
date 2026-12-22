import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, Index, JoinColumn } from 'typeorm';
import { User } from '../user/user.entity';

interface PredictionFactors {
  thirtyDayGrowth: number;
  ninetyDayGrowth: number;
  dataPoints: number;
  currentFollowers: number;
}

@Entity('growth_predictions')
@Index('idx_growth_predictions_user_date', ['user', 'createdAt'])
export class GrowthPrediction {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'pk_growth_predictions' })
  id: number;

  @ManyToOne(() => User, user => user.growthPredictions, {
    onDelete: 'CASCADE'
  })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_growth_predictions_user' })
  user: User;

  @Column({ type: 'int', name: 'predicted_followers' })
  predictedFollowers: number;

  @Column({ type: 'float', name: 'growth_rate' })
  growthRate: number;

  @Column({ type: 'float', name: 'confidence_score' })
  confidenceScore: number;

  @Column({ type: 'jsonb' })
  factors: PredictionFactors;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
