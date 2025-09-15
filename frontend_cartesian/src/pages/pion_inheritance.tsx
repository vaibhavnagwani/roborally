// Base class
class Pion {
    heading: number;
    position: number;
  
    constructor(heading: number, position: number) {
      this.heading = heading;
      this.position = position;
    }
  
    move(): number {
      return this.position + this.heading;
    }
  }
  
  // KingPion inherits from Pion
  class KingPion extends Pion {
    move(): number {
      return this.position + 2; // override move
    }
  }
  
  // KnightPion inherits from Pion
  class KnightPion extends Pion {
    move(): number {
      return this.position + 3; // override move
    }
  }
  
  // 👇 You can only have ONE default export
  export default Pion;
  
  export { KingPion, KnightPion };
  