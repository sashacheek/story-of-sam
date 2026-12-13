import { BaseScene } from "../support/BaseScene";

export class StorageCloset extends BaseScene {
  constructor() {
    super("StorageCloset");
    this.showUI = true;
  }

  create() {
    this.createBase("storage_closet", "Storage Closet");
    // const storage_to_rear = this.buttontool.makeButton(
    //   "storage_to_rear",
    //   () => this.moveLocation("RearDeck"),
    //   1,
    // );
    // this.buttontool.makeHover(storage_to_rear, "Rear Sector", 1090, 815);

    this.rear_container = this.add.container(1265, 1000);
    // this.rear_container.add()
    const rear_deck = this.buttontool.makeButton(
      "main_to_rear",
      () => this.moveLocation("RearDeck"),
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

    // Items
    // memory card
    const clickMemoryCard = (memory_card_1) => {
      this.registry.set("collected_memory_card_1", true);
      memory_card_1.destroy();
      // this.vidtool.vidText("memory_1", "(Sam): No way!");
      this.vidtool.vidSequence(
        [
          "assets/prototype_videos/card1_1.mp4",
          "assets/prototype_videos/card1_2.mp4",
          "assets/prototype_videos/card1_3.mp4",
          "assets/prototype_videos/card1_4.mp4",
          "assets/prototype_videos/card1_5.mp4",
        ],
        [
          "Sam: It's one of my missing memory chips!",
          "Unknown: Yeah, it's all going well. They don't suspect a thing.",
          [
            "Unknown: I told you I could handle this didn't I?",
            "...",
            "Unknown: Once I get that from the Research Lab, I should be ready to\nstart the next phase of the plan.",
          ],
          ["...", "Unknown: So just how much of that did you hear?"],
        ],
        () => {
          this.buttontool.addMemoryCardUI();
        },
      );
    };
    if (!this.registry.get("collected_memory_card_1")) {
      let memory_card_1;
      memory_card_1 = this.buttontool.makeButton(
        "storage_memory_card_1",
        () => clickMemoryCard(memory_card_1),
        1,
      );
    }

    // wires
    this.buttontool.makeButton("storage_wires_drawer", () =>
      this.texttool.frozenText("(Sam): There are loose wires in this drawer."),
    );

    // bucket
    // if (!this.registry.get("collected_bucket")) {
    //   const bucket = this.buttontool.makeButton(
    //     "storage_bucket",
    //     () =>
    //       this.buttontool.collectItem(
    //         bucket,
    //         "inv_bucket",
    //         "collected_bucket",
    //         "(Sam): There's a bucket here",
    //       ),
    //     1,
    //   );
    // }
  }
}
