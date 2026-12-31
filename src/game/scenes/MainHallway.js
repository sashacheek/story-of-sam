import { BaseScene } from "../support/BaseScene";

export class MainHallway extends BaseScene {
  constructor() {
    super("MainHallway");
    this.showUI = true;
  }

  create() {
    // DEGUG
    if (this.registry.get("skipPhaseOne")) {
      // Skip Phase 1
      for (var flag of this.registry.get("phaseOneFlags")) {
        this.registry.set(flag, true);
      }
      for (const [item, flag] of Object.entries(
        this.registry.get("phaseOneItems"),
      )) {
        this.buttontool.collectItem("", item, flag);
      }
    }

    // access denied
    const accessDenied = () => {
      let text = "(Sam): I don't have the access to go in there.";
      if (!this.registry.get("shown_access_denied")) {
        this.registry.set("shown_access_denied", true);
        this.vidtool.vidText("assets/prototype_videos/sample_video.mp4", text);
      } else {
        const audio = this.sound.add("keycard_deny", {
          volume: 0.4,
        });
        audio.once("complete", (soundInstance) => {
          this.time.delayedCall(300, () => {
            this.texttool.frozenText(text);
          });
        });

        audio.play();
      }
    };

    this.createBase("main_hallway", "Main Corridor");

    this.rear_container = this.add.container(965, 1000);
    // this.rear_container.add()
    const rear_deck = this.buttontool.makeButton(
      "main_to_rear",
      () => this.moveLocation("RearDeck", false),
      1,
      false,
      0,
      0,
    );
    this.rear_container.add(rear_deck);

    const rear_text = this.buttontool.makeHover(
      rear_deck,
      "Rear Sector",
      -155,
      -135,
    );

    this.rear_container.add(rear_text);

    this.tweens.add({
      targets: this.rear_container,
      y: 975,
      duration: 1000,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });

    // doors
    const research = this.buttontool.makeButtonArea(
      [
        { x: 277, y: 114 },
        { x: 49, y: 151 },
        { x: 44, y: 1080 },
        { x: 87, y: 1080 },
        { x: 274, y: 878 },
      ],
      () =>
        this.registry.get("collected_research_pass")
          ? this.moveLocation("Research")
          : accessDenied(),
    );
    this.buttontool.makeHover(research, "Research", 200, 400);

    const bathroom = this.buttontool.makeButtonArea(
      [
        { x: 587, y: 65 },
        { x: 461, y: 82 },
        { x: 461, y: 660 },
        { x: 587, y: 518 },
      ],
      () => accessDenied(),
    );
    this.buttontool.makeHover(bathroom, "Bathroom", 515, 240);

    const bunkers = this.buttontool.makeButtonArea(
      [
        { x: 778, y: 33 }, // top right
        { x: 698, y: 43 }, // top left
        { x: 697, y: 387 }, // bottom left
        { x: 776, y: 302 }, // bottom right
      ],
      () => accessDenied(),
    );
    this.buttontool.makeHover(bunkers, "Bunkers", 730, 130);

    const restricted = this.buttontool.makeButtonArea(
      [
        { x: 1022, y: 24 }, // top right
        { x: 909, y: 26 }, // top left
        { x: 909, y: 211 }, // bottom left
        { x: 1021, y: 212 }, // bottom right
      ],
      () => accessDenied(),
    );
    this.buttontool.makeHover(restricted, "Restricted\nHallway", 830, 50);

    const cafeteria = this.buttontool.makeButtonArea(
      [
        { x: 1297, y: 63 }, // top right
        { x: 1185, y: 45 }, // top left
        { x: 1184, y: 339 }, // bottom left
        { x: 1296, y: 461 }, // bottom right
      ],
      () => accessDenied(),
    );
    this.buttontool.makeHover(cafeteria, "Cafeteria", 990, 150);

    const bot_office = this.buttontool.makeButtonArea(
      [
        { x: 1838, y: 153 }, // top right
        { x: 1582, y: 111 }, // top left
        { x: 1579, y: 793 }, // bottom left
        { x: 1833, y: 1078 }, // bottom right
      ],
      () => this.moveLocation("BotOffice"),
    );
    this.buttontool.makeHover(bot_office, "Bot Office", 1380, 400);
  }
}
