export default class Board{
    boardSpace: [number, number];
    blockBlock: [number, number];

    constructor(
        boardSpace: [number, number],
        blocBlock: [number, number]
        ){
            this.boardSpace = boardSpace;
            this.blockBlock = blocBlock
        }
    
    construct(){
        return this.blockBlock, this.boardSpace
    }
}