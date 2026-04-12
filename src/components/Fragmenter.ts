import * as THREE from 'three';

export class Fragmenter {
  private model: THREE.Object3D;
  private originalPositions: Map<THREE.Object3D, THREE.Vector3> = new Map();
  private targetPositions: Map<THREE.Object3D, THREE.Vector3> = new Map();
  private parentPivot: THREE.Vector3;
  private isFragmented: boolean = false;
  private progress: number = 0;
  private targetProgress: number = 0;
  private isAnimating: boolean = false;
  private animationSpeed: number = 0.03;
  private onUpdate: (() => void) | null = null;

  constructor(model: THREE.Object3D, parentPivotName?: string) {
    this.model = model;
    this.parentPivot = new THREE.Vector3();
    this.storeOriginalPositions(parentPivotName);
  }

  private storeOriginalPositions(pivotName?: string): void {
    if (pivotName) {
      const pivotObject = this.model.getObjectByName(pivotName);
      if (pivotObject) {
        this.parentPivot.copy(pivotObject.position);
      }
    }

    this.model.traverse((child) => {
      if (child !== this.model) {
        this.originalPositions.set(child, child.position.clone());
      }
    });

    this.computeTargetPositions();
  }

  private computeTargetPositions(): void {
    const multiplier = 1.5;

    this.targetPositions.clear();

    this.model.traverse((child) => {
      if (child === this.model) return;
      if (child.position.distanceTo(this.parentPivot) < 0.001) return;

      const original = this.originalPositions.get(child);
      if (!original) return;

      const direction = new THREE.Vector3().subVectors(original, this.parentPivot);
      const distance = direction.length();

      if (distance > 0) {
        direction.multiplyScalar(multiplier);
        const target = original.clone().add(direction);
        this.targetPositions.set(child, target);
      } else {
        this.targetPositions.set(child, original.clone());
      }
    });
  }

  public setUpdateCallback(callback: () => void): void {
    this.onUpdate = callback;
  }

  public getModel(): THREE.Object3D {
    return this.model;
  }

  public setParentPivot(pivotName: string): void {
    const pivotObject = this.model.getObjectByName(pivotName);
    if (pivotObject) {
      this.parentPivot.copy(pivotObject.position);
      this.computeTargetPositions();
    }
  }

  public setParentPivotPosition(position: THREE.Vector3): void {
    this.parentPivot.copy(position);
    this.computeTargetPositions();
  }

  public setAnimationSpeed(speed: number): void {
    this.animationSpeed = speed;
  }

  public update(): void {
    if (!this.isAnimating) return;

    const diff = this.targetProgress - this.progress;

    if (Math.abs(diff) < 0.001) {
      this.progress = this.targetProgress;
      this.isAnimating = false;
      this.applyPositions();
      return;
    }

    this.progress += diff * this.animationSpeed;
    this.applyPositions();

    if (this.onUpdate) {
      this.onUpdate();
    }
  }

  private applyPositions(): void {
    this.model.traverse((child) => {
      if (child === this.model) return;

      const original = this.originalPositions.get(child);
      const target = this.targetPositions.get(child);

      if (original && target) {
        child.position.lerpVectors(original, target, this.progress);
      }
    });
  }

  public fragment(): void {
    if (this.isFragmented && this.progress >= 1) return;

    this.computeTargetPositions();
    this.targetProgress = 1;
    this.isAnimating = true;
    this.isFragmented = true;
  }

  public unfragment(): void {
    if (!this.isFragmented && this.progress <= 0) return;

    this.targetProgress = 0;
    this.isAnimating = true;
    this.isFragmented = false;
  }

  public toggle(): void {
    if (this.isAnimating) return;

    if (this.isFragmented) {
      this.unfragment();
    } else {
      this.fragment();
    }
  }

  public getIsFragmented(): boolean {
    return this.isFragmented;
  }

  public getProgress(): number {
    return this.progress;
  }

  public getIsAnimating(): boolean {
    return this.isAnimating;
  }
}