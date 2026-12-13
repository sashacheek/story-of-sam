import * as SceneState from "../support/SceneState";
import * as texttool from "./TextTool";

function makeButton(
  img,
  action,
  alpha = 0.001,
  flag = false,
  x = SceneState.getScene().gameCenterX,
  y = SceneState.getScene().gameCenterY,
  force = false,
  rotate = 0,
) {
  const button = SceneState.getScene().add.image(x, y, img).setAngle(rotate);
  button.setAlpha(alpha);
  button.setInteractive({ pixelPerfect: true });
  button.on("pointerdown", () => {
    if (SceneState.getScene().registry.get("frozen") != true || force == true) {
      action();
    }
  });

  if (flag) {
    SceneState.getScene().registry.set(flag, true);
  }
  return button;
}

function makeButtonArea(
  area,
  action,
  alpha = 0.001,
  flag = false,
  x = SceneState.getScene().gameCenterX,
  y = SceneState.getScene().gameCenterY,
  force = false,
) {
  // const area = [
  //   { x: 1920, y: 170 },
  //   { x: 1755, y: 90 },
  //   { x: 1755, y: 600 },
  //   { x: 1920, y: 730 },
  // ];

  //   const points = [0, 0, 120, 0, 160, 80, 40, 100];
  // const polyShape = new Phaser.Geom.Polygon(points);
  // const polyObject = this.add.polygon(200, 150, points, 0x3b82f6);

  // polyObject.setInteractive(polyShape, Phaser.Geom.Polygon.Contains);

  // polyObject.on('pointerdown', (pointer) => {
  //   console.log('Clicked polygon at:', pointer.worldX, pointer.worldY);
  // });

  const button = SceneState.getScene().add.graphics();
  button.fillStyle(0x222222, 1);
  button.lineStyle(2, 0x00ff00, 1);
  button.fillPoints(area, true, true);
  button.setAlpha(alpha);
  // button.setInteractive({ pixelPerfect: true });

  const hitArea = new Phaser.Geom.Polygon(area);
  button.setInteractive(hitArea, Phaser.Geom.Polygon.Contains);
  button.on("pointerdown", () => {
    if (SceneState.getScene().registry.get("frozen") != true || force == true) {
      action();
    }
  });
  if (flag) {
    SceneState.getScene().registry.set(flag, true);
  }
  return button;
}

function makeHover(area, text, x, y) {
  const name = SceneState.getScene().add.text(x, y, text, {
    fontFamily: "Walter Turncoat",
    fontSize: 48,
    color: "black",
    padding: { x: 10, y: 5 },
    strokeThickness: 10,
    align: "center",
  });
  name.elem_type = "hoverText";
  name.setAlpha(0);
  area.on("pointerover", () => {
    name.setAlpha(1);
  });
  area.on("pointerout", () => {
    SceneState.getScene().tweens.killTweensOf(name);
    SceneState.getScene().tweens.add({
      targets: name,
      alpha: 0,
      duration: 150,
      ease: "Quad.easeOut",
    });
  });
  return name;
}

function collectItem(item = "", inv_item, flag, text = "") {
  if (item != "") {
    item.destroy();
  }
  const ui = SceneState.getScene().scene.get("UI");
  ui.addItem(inv_item);
  SceneState.getScene().registry.set(flag, true);
  if (text != "") {
    texttool.frozenText(text);
  }
}

function addCardUI(item = "", inv_item, flag, text = "") {
  if (item != "") {
    item.destroy();
  }
  const ui = SceneState.getScene().scene.get("UI");
  ui.addCard(inv_item);
  SceneState.getScene().registry.set(flag, true);
  if (text != "") {
    texttool.frozenText(text);
  }
}

function addMemoryCardUI() {
  const ui = SceneState.getScene().scene.get("UI");
  ui.addMemoryCard();
}

function addEnergyCellUI() {
  const ui = SceneState.getScene().scene.get("UI");
  ui.addEnergyCell();
}

function canDrop(dropped_on_item, action, area = false) {
  if (area) {
    dropped_on_item.setInteractive({
      hitArea: new Phaser.Geom.Polygon(area),
      hitAreaCallback: Phaser.Geom.Polygon.Contains,
      dropZone: true,
    });
  } else {
    dropped_on_item.setInteractive({ dropZone: true });
  }
  dropped_on_item._onDropAction = action;
}

export {
  makeButton,
  makeButtonArea,
  makeHover,
  collectItem,
  canDrop,
  addCardUI,
  addMemoryCardUI,
  addEnergyCellUI,
};
