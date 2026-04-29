import { ABTest, ABTestMetrics } from '@/types';

interface ABTestConfig {
  name: string;
  description: string;
  controlConfig: Record<string, unknown>;
  treatmentConfig: Record<string, unknown>;
  sampleSize: number;
}

export class ABTestEngine {
  private tests: Map<string, ABTest> = new Map();

  createTest(config: ABTestConfig): ABTest {
    const testId = `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const test: ABTest = {
      testId,
      name: config.name,
      description: config.description,
      controlGroup: {
        name: '对照组',
        userCount: Math.floor(config.sampleSize / 2),
        config: config.controlConfig,
      },
      treatmentGroup: {
        name: '实验组',
        userCount: Math.floor(config.sampleSize / 2),
        config: config.treatmentConfig,
      },
      sampleSize: config.sampleSize,
      startTime: new Date(),
      status: 'running',
      metrics: {
        control: {},
        treatment: {},
        significance: 0,
        winner: 'none',
      },
    };
    
    this.tests.set(testId, test);
    return test;
  }

  assignUserToGroup(userId: string, test: ABTest): 'control' | 'treatment' {
    const hash = this.simpleHash(userId + test.testId);
    return hash % 2 === 0 ? 'control' : 'treatment';
  }

  updateMetrics(
    testId: string,
    group: 'control' | 'treatment',
    metrics: Record<string, number>
  ): void {
    const test = this.tests.get(testId);
    if (!test) return;
    
    test.metrics[group] = {
      ...test.metrics[group],
      ...metrics,
    };
    
    this.calculateSignificance(test);
  }

  calculateSignificance(test: ABTest): SignificanceResult {
    const { control, treatment } = test.metrics;
    
    const controlRate = control.conversions && control.impressions
      ? control.conversions / control.impressions
      : 0;
    const treatmentRate = treatment.conversions && treatment.impressions
      ? treatment.conversions / treatment.impressions
      : 0;
    
    const pooledRate = controlRate + treatmentRate / 2;
    
    const se = Math.sqrt(
      2 * pooledRate * (1 - pooledRate) / (test.sampleSize / 2)
    );
    
    const zScore = se > 0 ? Math.abs(treatmentRate - controlRate) / se : 0;
    
    const significance = this.normalCDF(zScore);
    
    test.metrics.significance = significance;
    
    if (significance >= 0.95) {
      test.metrics.winner = treatmentRate > controlRate ? 'treatment' : 'control';
    } else {
      test.metrics.winner = 'none';
    }
    
    return {
      significance,
      zScore,
      controlRate,
      treatmentRate,
      isSignificant: significance >= 0.95,
    };
  }

  determineWinner(test: ABTest): 'control' | 'treatment' | 'none' {
    return test.metrics.winner;
  }

  getTest(testId: string): ABTest | undefined {
    return this.tests.get(testId);
  }

  getAllTests(): ABTest[] {
    return Array.from(this.tests.values());
  }

  completeTest(testId: string): ABTest | undefined {
    const test = this.tests.get(testId);
    if (test) {
      test.status = 'completed';
      test.endTime = new Date();
    }
    return test;
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  private normalCDF(x: number): number {
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;
    
    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x) / Math.sqrt(2);
    
    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
    
    return 0.5 * (1.0 + sign * y);
  }
}

interface SignificanceResult {
  significance: number;
  zScore: number;
  controlRate: number;
  treatmentRate: number;
  isSignificant: boolean;
}

export const abTestEngine = new ABTestEngine();
