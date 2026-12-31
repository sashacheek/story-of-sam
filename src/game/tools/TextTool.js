import * as SceneState from "../support/SceneState";
import * as uitool from "./UITool";

let dialogueGeneration = 0;
let activeSession = null;

function cleanUpText(scene) {
  let disposed = false;
  const cleanups = [];

  const add = (fn) => {
    if (disposed) {
      try {
        fn();
      } catch {}
      return;
    }
    cleanups.push(fn);
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;

    while (cleanups.length > 0) {
      const fn = cleanups.pop();
      try {
        fn();
      } catch {
        // Ignore teardown errors during scene/UI shutdown
      }
    }
  };

  const onShutdown = () => dispose();
  scene?.events?.once("shutdown", onShutdown);
  add(() => scene?.events?.off("shutdown", onShutdown));

  return {
    add,
    dispose,
    isDisposed: () => disposed,
  };
}

function startDialogueSession(scene, onComplete) {
  if (activeSession) {
    activeSession.dispose();
    activeSession = null;
  }

  const generation = ++dialogueGeneration;
  const disposer = cleanUpText(scene);

  const isCurrent = () =>
    !disposer.isDisposed() &&
    generation === dialogueGeneration &&
    SceneState.getScene() === scene;

  const trackTimer = (timer) => {
    if (!timer) return timer;
    disposer.add(() => {
      timer.remove(false);
      timer.destroy();
    });
    return timer;
  };

  const trackObject = (obj) => {
    if (!obj) return obj;
    disposer.add(() => {
      scene?.tweens?.killTweensOf(obj);
      if (typeof obj.destroy === "function") obj.destroy();
    });
    return obj;
  };

  const trackAudio = (sound) => {
    if (!sound) return sound;
    disposer.add(() => {
      try {
        sound.stop();
        sound.destroy();
      } catch {}
    });
    return sound;
  };

  const trackInput = (eventName, handler) => {
    scene?.input?.on(eventName, handler);
    disposer.add(() => scene?.input?.off(eventName, handler));
  };

  const session = {
    isCurrent,
    trackTimer,
    trackObject,
    trackAudio,
    trackInput,
    dispose: () => {
      disposer.dispose();
      if (activeSession === session) {
        activeSession = null;
      }
    },
    finishSession: () => {
      disposer.dispose();
      if (activeSession === session) {
        activeSession = null;
      }
      if (onComplete) onComplete();
    },
  };

  activeSession = session;
  return session;
}

function removeContinue(scene = SceneState.getScene()) {
  if (!scene) return;

  if (scene.continueTimer) {
    scene.continueTimer.remove(false);
    scene.continueTimer.destroy();
    scene.continueTimer = null;
  }

  if (scene.continueText) {
    scene.tweens.killTweensOf(scene.continueText);
    scene.continueText.destroy();
    scene.continueText = null;
  }
}

function showContinue(session) {
  const scene = SceneState.getScene();
  if (!scene || !session?.isCurrent()) return;

  removeContinue(scene);

  const continueText = scene.add
    .text(650, 745, "Click Anywhere To Continue", {
      fontFamily: "Walter Turncoat",
      fontSize: 48,
      color: "black",
      padding: { x: 10, y: 5 },
      strokeThickness: 10,
      align: "right",
    })
    .setDepth(102);

  scene.continueText = continueText;

  scene.tweens.add({
    targets: continueText,
    alpha: { from: 0, to: 1 },
    ease: "Sine.InOut",
    duration: 900,
    repeat: -1,
    yoyo: true,
  });

  session.trackObject({
    destroy: () => {
      if (scene.continueText === continueText) {
        scene.continueText = null;
      }
      scene.tweens?.killTweensOf(continueText);
      continueText.destroy();
    },
  });
}

function createTimer(session, isLineActive) {
  const scene = SceneState.getScene();
  if (!scene || !session?.isCurrent()) return;

  removeContinue(scene);

  const continueTimer = scene.time.delayedCall(
    5000,
    () => {
      if (scene.continueTimer === continueTimer) {
        scene.continueTimer = null;
      }
      if (!session.isCurrent() || !isLineActive()) return;
      showContinue(session);
    },
    [],
    scene,
  );

  scene.continueTimer = continueTimer;

  session.trackTimer({
    remove: (dispatch) => continueTimer.remove(dispatch),
    destroy: () => {
      if (scene.continueTimer === continueTimer) {
        scene.continueTimer = null;
      }
      continueTimer.destroy();
    },
  });
}

function animateText(target, session, speedInMs = 36, delayMs = 100) {
  const scene = target?.scene ?? SceneState.getScene();
  const message = target.text;
  const invisibleMessage = message.replace(/[^ ]/g, " ");
  target.text = "";

  if (!scene || !session?.isCurrent()) {
    target.text = message;
    return Promise.resolve();
  }

  let lineCleanedUp = false;
  let finished = false;
  let started = false;
  let timer = null;
  let delayedStart = null;
  let audio = null;

  const stopLineTimers = () => {
    if (delayedStart) {
      delayedStart.remove(false);
      delayedStart = null;
    }
    if (timer) {
      timer.destroy();
      timer = null;
    }
  };

  const stopLineAudio = () => {
    if (!audio) return;
    const currentAudio = audio;
    audio = null;
    try {
      currentAudio.stop();
      currentAudio.destroy();
    } catch {}
  };

  const cleanupLine = () => {
    if (lineCleanedUp) return;
    lineCleanedUp = true;
    stopLineTimers();
    stopLineAudio();
  };

  session.trackAudio({
    stop: () => {},
    destroy: cleanupLine,
  });

  try {
    audio = scene.sound?.add("keyboard", { loop: true, volume: 0.2 }) ?? null;
    audio?.play();
  } catch {
    audio = null;
  }

  let visibleText = "";

  return new Promise((resolve) => {
    const finish = (completeText = false) => {
      if (finished) return;
      finished = true;
      cleanupLine();
      if (completeText && target?.scene) {
        target.text = message;
      }
      resolve();
    };

    delayedStart = scene.time.delayedCall(delayMs, () => {
      if (!session.isCurrent()) {
        finish(false);
        return;
      }
      started = true;

      timer = scene.time.addEvent({
        delay: speedInMs,
        loop: true,
        callback: () => {
          if (!session.isCurrent() || !target || !target.scene) {
            finish(false);
            return;
          }

          visibleText += message[visibleText.length];
          target.text =
            visibleText + invisibleMessage.substring(visibleText.length);

          if (visibleText.length >= message.length) {
            finish(true);
          }
        },
      });
    });

    target.skipText = () => {
      if (finished || !started || !session.isCurrent()) return;
      finish(true);
    };
  });
}

function frozenText(text, onClose) {
  const scene = SceneState.getScene();
  if (!scene) return;

  const session = startDialogueSession(scene, () => {
    scene.registry.set("frozen", false);
    uitool.unhideTexts();
    if (onClose) onClose();
  });

  removeContinue(scene);
  uitool.hideTexts();
  scene.registry.set("frozen", true);

  const textBg = scene.add
    .image(960, 920, "text_bar_trimmed")
    .setScale(0.9)
    .setDepth(100);

  const textObj = scene.add
    .text(130, 850, text, {
      fontFamily: "Walter Turncoat",
      fontSize: 48,
      color: "black",
    })
    .setDepth(101);

  session.trackObject(textBg);
  session.trackObject(textObj);

  scene.tweens.add({
    targets: textBg,
    scale: 1,
    ease: "Power2",
    duration: 100,
  });

  let finished = false;
  let closing = false;

  animateText(textObj, session).then(() => {
    if (!session.isCurrent() || closing) return;
    finished = true;
    createTimer(session, () => finished && !closing && session.isCurrent());
  });

  const clickHandler = () => {
    if (!session.isCurrent() || closing) return;

    if (!finished) {
      textObj.skipText?.();
      return;
    }

    closing = true;
    removeContinue(scene);
    scene.input.off("pointerdown", clickHandler);

    let pendingTweens = 2;
    const onTweenDone = () => {
      pendingTweens -= 1;
      if (pendingTweens <= 0) {
        session.finishSession();
      }
    };

    scene.tweens.add({
      targets: textObj,
      scale: 0.9,
      x: 220,
      duration: 100,
      ease: "Power2",
      onComplete: () => {
        textObj.destroy();
        onTweenDone();
      },
    });

    scene.tweens.add({
      targets: textBg,
      scale: 0.9,
      duration: 100,
      ease: "Power2",
      onComplete: () => {
        textBg.destroy();
        onTweenDone();
      },
    });
  };

  session.trackInput("pointerdown", clickHandler);
}

function frozenTexts(texts, action = null, executeAtEnd = false) {
  const scene = SceneState.getScene();
  if (!scene || !Array.isArray(texts) || texts.length === 0) return;

  const session = startDialogueSession(scene, () => {
    scene.registry.set("frozen", false);
    uitool.unhideTexts();
    if (action && executeAtEnd) {
      action();
    }
  });

  let btn = null;
  let index = 0;
  let textBg = null;

  const showNext = () => {
    if (!session.isCurrent()) return;

    removeContinue(scene);

    if (index === texts.length - 1 && action && !executeAtEnd) {
      btn = action();
      if (btn) {
        session.trackObject(btn);
        if (typeof btn.setScale === "function") {
          btn.setScale(0.9);
          scene.tweens.add({
            targets: btn,
            scale: 1,
            duration: 100,
          });
        }
      }
    }

    if (index >= texts.length) {
      const finishClose = () => {
        session.finishSession();
      };

      if (textBg) {
        scene.tweens.add({
          targets: textBg,
          scale: 0.9,
          duration: 100,
          onComplete: () => {
            textBg.destroy();
            textBg = null;
            finishClose();
          },
        });
      } else {
        finishClose();
      }

      if (btn && typeof btn.destroy === "function") {
        scene.tweens.add({
          targets: btn,
          scale: 0.9,
          duration: 100,
          onComplete: () => btn.destroy(),
        });
      }
      return;
    }

    scene.registry.set("frozen", true);
    uitool.hideTexts();

    if (!textBg) {
      textBg = scene.add.image(960, 920, "text_bar_trimmed");
      textBg.setScale(0.9).setDepth(100);
      session.trackObject(textBg);
      scene.tweens.add({
        targets: textBg,
        scale: 1,
        duration: 100,
      });
    }

    const textObj = scene.add
      .text(130, 850, texts[index], {
        fontFamily: "Walter Turncoat",
        fontSize: 48,
        color: "black",
      })
      .setDepth(101);

    session.trackObject(textObj);

    let finished = false;
    let advancing = false;

    animateText(textObj, session).then(() => {
      if (!session.isCurrent() || advancing) return;
      finished = true;
      createTimer(session, () => finished && !advancing && session.isCurrent());
    });

    const clickHandler = () => {
      if (!session.isCurrent() || advancing) return;

      if (!finished) {
        textObj.skipText?.();
        return;
      }

      advancing = true;
      removeContinue(scene);
      scene.input.off("pointerdown", clickHandler);

      scene.tweens.add({
        targets: textObj,
        alpha: 0,
        duration: 100,
        onComplete: () => {
          textObj.destroy();
          index++;
          showNext();
        },
      });
    };

    session.trackInput("pointerdown", clickHandler);
  };

  showNext();
}

export { frozenText, frozenTexts };
