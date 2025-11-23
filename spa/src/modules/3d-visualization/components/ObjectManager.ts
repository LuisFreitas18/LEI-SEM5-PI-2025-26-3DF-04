import * as THREE from 'three';
import { Port3DObject, PortElementType } from '../types';

/**
 * Object Manager - Centralized management of 3D objects
 */
export class ObjectManager {
  private objects: Map<string, Port3DObject> = new Map();
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  /**
   * Adds an object to the scene and the manager
   */
  addObject(object: Port3DObject): void {
    // Avoid duplicate meshes when re-adding an object with the same id
    if (this.objects.has(object.id)) {
      this.removeObject(object.id);
    }

    // Tag mesh hierarchy so raycasting can map back to this object
    this.markMeshHierarchy(object.mesh, object.id);

    this.objects.set(object.id, object);
    this.scene.add(object.mesh);
    console.log(`Object added: ${object.id} (${object.type})`);
  }

  /**
   * Removes an object from the scene and the manager
   */
  removeObject(id: string): boolean {
    const object = this.objects.get(id);
    if (object) {
      this.scene.remove(object.mesh);

      // Memory cleanup
      if (object.mesh instanceof THREE.Mesh) {
        object.mesh.geometry?.dispose();
        if (Array.isArray(object.mesh.material)) {
          object.mesh.material.forEach(mat => mat.dispose());
        } else {
          object.mesh.material?.dispose();
        }
      }

      this.objects.delete(id);
      console.log(`Object removed: ${id}`);
      return true;
    }
    console.warn(`Object not found: ${id}`);
    return false;
  }

  /**
   * Find an object by ID
   */
  getObject(id: string): Port3DObject | undefined {
    return this.objects.get(id);
  }

  /**
   * Find an object by any mesh in its hierarchy (useful for raycasting)
   */
  getObjectByMesh(mesh: THREE.Object3D): Port3DObject | undefined {
    let current: THREE.Object3D | null = mesh;
    while (current) {
      const id = (current.userData as any)?.portObjectId as string | undefined;
      if (id && this.objects.has(id)) {
        return this.objects.get(id);
      }
      current = current.parent;
    }
    return undefined;
  }

  /**
   * Lists all objects of a specific type
   */
  getObjectsByType(type: PortElementType): Port3DObject[] {
    return Array.from(this.objects.values()).filter(obj => obj.type === type);
  }

  /**
   * Lists all objects
   */
  getAllObjects(): Port3DObject[] {
    return Array.from(this.objects.values());
  }

  /**
   * Updates the position of an object
   */
  updateObjectPosition(id: string, position: { x: number, y: number, z: number }): boolean {
    const object = this.objects.get(id);
    if (object) {
      object.mesh.position.set(position.x, position.y, position.z);
      console.log(`Position updated for ${id}: ${position.x}, ${position.y}, ${position.z}`);
      return true;
    }
    return false;
  }

  /**
   * Updates the scale of an object
   */
  updateObjectScale(id: string, scale: { x: number, y: number, z: number }): boolean {
    const object = this.objects.get(id);
    if (object) {
      object.mesh.scale.set(scale.x, scale.y, scale.z);
      console.log(`Scale updated for ${id}: ${scale.x}, ${scale.y}, ${scale.z}`);
      return true;
    }
    return false;
  }

  /**
   * Updates the color of a container
   */
  updateContainerColor(id: string, color: number): boolean {
    const object = this.objects.get(id);
    if (object && object.type === PortElementType.CARGO) {
      object.mesh.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const newMaterial = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.7,
            metalness: 0.3,
            emissive: color,
            emissiveIntensity: 0.05,
          });
          child.material = newMaterial;
        }
      });
      console.log(`Color updated for ${id}: 0x${color.toString(16)}`);
      return true;
    }
    return false;
  }

  /**
   * Cleanup all objects
   */
  dispose(): void {
    this.objects.forEach((object) => {
      this.scene.remove(object.mesh);
    });
    this.objects.clear();
    console.log('All objects disposed');
  }

  /**
   * Helper to mark a mesh hierarchy with the managed object id
   */
  private markMeshHierarchy(mesh: THREE.Object3D, objectId: string): void {
    mesh.userData.portObjectId = objectId;
    mesh.traverse((child) => {
      child.userData.portObjectId = objectId;
    });
  }
}
