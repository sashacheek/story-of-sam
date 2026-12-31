import { BaseScene } from "../support/BaseScene";

export class ClockPuzzle extends BaseScene {
  constructor() {
    super("ClockPuzzle");
    this.showUI = false;
  }

  preload() {
    this.load.setPath("assets");
    this.load.video("clock_1", "prototype_videos/clock_1.mp4");
    this.load.video("clock_2", "prototype_videos/clock_2.mp4");
    this.load.video("clock_3", "prototype_videos/clock_3.mp4");
  }

  create() {
    this.createBase("clock_puzzle", "");
    // this.addImage("clock_numbers");

    const nodes = {
      1: [2, 13],
      2: [1, 10],
      3: [4],
      4: [3, 5, 8],
      5: [4],
      6: [7],
      7: [6, 8, 21],
      8: [4, 7],
      9: [10],
      10: [2, 9, 11, 18],
      11: [10],
      12: [13, 20],
      13: [1, 12, 14],
      14: [13],
      15: [16],
      16: [15, 19],
      17: [18],
      18: [10, 17, 19],
      19: [16, 18],
      20: [12, 21],
      21: [7, 20],
    };

    const nodeCoords = {
      1: [567, 95],
      2: [760, 95],
      3: [975, 180],
      4: [1300, 180],
      5: [1645, 180],
      6: [455, 285],
      7: [1065, 285],
      8: [1300, 285],
      9: [660, 397],
      10: [760, 397],
      11: [1414, 397],
      12: [345, 495],
      13: [567, 495],
      14: [1183, 495],
      15: [870, 585],
      16: [1530, 585],
      17: [228, 685], // done
      18: [760, 685],
      19: [1530, 685],
      20: [345, 775],
      21: [1065, 775],
    };

    // set drawing params
    this.curNode = nodeCoords[17];

    this.graphics = this.add.graphics();

    const win_stack = [17, 18, 10, 2, 1, 13, 12, 20, 21, 7, 8, 4, 5];
    const line_stack = [];

    if (this.registry.get("tripped_bot")) {
      for (let j = 0; j < win_stack.length - 1; j++) {
        let i = win_stack[j];
        let last_node = win_stack[j + 1];
        const small = i < last_node ? i : last_node;
        const large = i > last_node ? i : last_node;
      }
    } else {
      const nodes_stack = [17];

      for (let i = 1; i <= 21; i++) {
        // if (i == 17) {
        //   continue;
        // }
        const node = this.add.circle(
          nodeCoords[i][0],
          nodeCoords[i][1],
          30,
          0x000000,
          0.001,
        );
        this.buttontool.makeButtonCircle(node, () => {
          const last_node = nodes_stack.at(-1);
          if (nodes[last_node].includes(i)) {
            if (!nodes_stack.includes(i)) {
              const small = i < last_node ? i : last_node;
              const large = i > last_node ? i : last_node;
              nodes_stack.push(i);
              // draw line from past node to current node
              const line = this.add.graphics();
              line.lineStyle(14, 0x000000, 1);
              line.lineBetween(
                nodeCoords[i][0],
                nodeCoords[i][1],
                this.curNode[0],
                this.curNode[1],
              );
              line.fillStyle(0x000000, 1);
              line.fillCircle(this.curNode[0], this.curNode[1], 14 / 2);
              this.graphics.fillCircle(
                nodeCoords[i][0],
                nodeCoords[i][1],
                14 / 2,
              );
              line_stack.push(line);
            } else {
              if (nodes_stack.length > 1 && i == nodes_stack.at(-2)) {
                nodes_stack.pop();
                line_stack.at(-1).destroy();
                line_stack.pop();
              }
            }
            this.curNode = nodeCoords[i];
          }
          // win check
          if (
            nodes_stack.length === win_stack.length &&
            nodes_stack.every((val, index) => val === win_stack[index])
          ) {
            // trigger video
            this.vidtool.vidSequence(
              [
                "assets/prototype_videos/clock_1.mp4",
                "assets/prototype_videos/clock_2.mp4",
                "assets/prototype_videos/clock_3.mp4",
              ],
              [
                "Sam: What? I meant to scramble it, not just change the hour a little!\nThere's no way just this will get the engineer's attention.",
                "Bot: Wait, the clock is off. That's odd.",
              ],
              () => {
                this.registry.set("tripped_bot", true);
                this.moveLocation("BotOffice", false);
              },
            );
          }
        });
      }
    }

    this.buttontool.makeButton(
      "credits_to_menu",
      () => this.moveLocation("BotOffice", false),
      1,
    );
  }
  update() {
    const pointer = this.input.activePointer;
    this.graphics.clear();
    this.graphics.lineStyle(14, 0x000000, 1);
    this.graphics.lineBetween(
      this.curNode[0],
      this.curNode[1],
      pointer.worldX,
      pointer.worldY,
    );
    this.graphics.fillStyle(0x000000, 1);
    this.graphics.fillCircle(this.curNode[0], this.curNode[1], 14 / 2);
    this.graphics.fillCircle(pointer.worldX, pointer.worldY, 14 / 2);
  }
}
