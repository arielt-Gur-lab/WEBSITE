declare module "d3-force-3d" {
  interface ForceCollide {
    radius(value: number | ((d: unknown) => number)): this
    iterations(value: number): this
  }
  export function forceCollide(): ForceCollide
}
