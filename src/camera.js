// Frames stay in this tab. Only the selected review path leaves the device.
const spotCamera = (() => {
  let cleanup = () => {},
    result = "",
    generation = 0;
  const prompts = [
    "Face the camera and hold still",
    "Slowly turn to your left",
    "Slowly turn to your right",
  ];
  function stop() {
    generation++;
    cleanup();
    cleanup = () => {};
  }
  function reset() {
    stop();
    result = "";
  }
  function pose(faces) {
    if (faces.length !== 1) return null;
    const p = faces[0],
      a = p[33],
      b = p[263],
      nose = p[1];
    const distance = Math.abs(b.x - a.x);
    if (
      distance < 0.095 ||
      Math.abs(nose.x - 0.5) > 0.32 ||
      Math.abs(nose.y - 0.5) > 0.32 ||
      Math.abs(a.y - b.y) > 0.24 * distance
    )
      return null;
    // The video is mirrored only in CSS. The applicant's left is camera right.
    return (nose.x - (a.x + b.x) / 2) / distance;
  }
  function mount() {
    const box = document.getElementById("face-check");
    const submit = box.closest("form").querySelector(".primary");
    function finish(choice) {
      stop();
      result = choice;
      submit.disabled = false;
      box.innerHTML =
        choice === "motion"
          ? '<b class="Cleared">✓ Camera movement check complete</b><p>Your camera is off. Your ID still needs staff review.</p>'
          : '<b>Staff identity check requested</b><p>The leasing team will need to verify your identity separately.</p><button type="button">Use the camera instead</button>';
      const retry = box.querySelector("button");
      if (retry)
        retry.onclick = () => {
          result = "";
          mount();
        };
    }
    if (result) return finish(result);
    submit.disabled = true;
    box.innerHTML =
      '<b>Quick camera check</b><p>Look straight ahead, then turn left and right. By starting, you agree to on-device facial movement analysis. We save only the outcome. No photos, video or face measurements are uploaded.</p><video hidden muted playsinline autoplay></video><div class="face-stages" hidden><i></i><i></i><i></i></div><p role="status"></p><button type="button" class="start-camera">Start camera</button><button type="button" class="manual">Request a staff check instead</button>';
    const video = box.querySelector("video"),
      info = box.querySelector("[role=status]"),
      start = box.querySelector(".start-camera"),
      stages = box.querySelector(".face-stages");
    box.querySelector(".manual").onclick = () => finish("manual");
    start.onclick = async () => {
      stop();
      const current = generation;
      let stream,
        model,
        timer,
        limit,
        phase = 0,
        since = 0,
        prev = 0,
        lastYaw = null,
        stable = 0,
        lastFrame = -1;
      function cancel() {
        if (generation === current) {
          stop();
          info.textContent = "Camera stopped. You can try again.";
        }
      }
      cleanup = () => {
        clearTimeout(timer);
        clearTimeout(limit);
        stream?.getTracks().forEach((t) => t.stop());
        video.srcObject = null;
        video.hidden = true;
        stages.hidden = true;
        model?.close();
        start.hidden = false;
        start.textContent = "Retry camera";
        document.removeEventListener("visibilitychange", cancel);
        window.removeEventListener("pagehide", cancel);
      };
      start.hidden = true;
      info.textContent = "Allow camera access when prompted.";
      document.addEventListener("visibilitychange", cancel);
      window.addEventListener("pagehide", cancel);
      limit = setTimeout(cancel, 90000);
      function failed(err) {
        if (generation !== current) return;
        stop();
        info.textContent =
          err.name === "NotAllowedError"
            ? "Allow camera access in your browser settings or request a staff check."
            : "Camera unavailable. Try again in a current browser with good lighting, or request a staff check.";
      }
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });
        if (generation !== current) {
          media.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = media;
        video.hidden = false;
        video.muted = true;
        video.srcObject = stream;
        await video.play();
        if (generation !== current) return;
        info.textContent = "Preparing the movement check…";
        const { FaceLandmarker, FilesetResolver } =
          await import("/vision_bundle.mjs");
        const engine = await FilesetResolver.forVisionTasks(location.origin);
        if (generation !== current) return;
        const detector = await FaceLandmarker.createFromOptions(engine, {
          baseOptions: { modelAssetPath: "/face.task", delegate: "CPU" },
          runningMode: "VIDEO",
          numFaces: 2,
        });
        if (generation !== current) {
          detector.close();
          return;
        }
        model = detector;
        stages.hidden = false;
        video.scrollIntoView({ block: "center" });
        function frame() {
          if (current !== generation) return;
          try {
            const now = performance.now();
            if (video.readyState >= 2 && lastFrame !== video.currentTime) {
              lastFrame = video.currentTime;
              const faces = model.detectForVideo(video, now).faceLandmarks;
              const yaw = pose(faces);
              const correct =
                yaw !== null &&
                (phase === 0
                  ? Math.abs(yaw) < 0.11
                  : phase === 1
                    ? yaw > 0.18
                    : yaw < -0.18);
              if (
                !correct ||
                now - prev > 550 ||
                lastYaw === null ||
                Math.abs(lastYaw - yaw) > 0.11
              ) {
                since = now;
                stable = 0;
              }
              if (correct) stable++;
              prev = now;
              lastYaw = yaw;
              info.textContent =
                yaw === null
                  ? faces.length > 1
                    ? "Only one person should be in view."
                    : "Center your face in the frame."
                  : prompts[phase];
              if (stable >= 4 && now - since >= 500) {
                stages.children[phase].className = "done";
                phase++;
                stable = 0;
                lastYaw = null;
                if (phase === 3) return finish("motion");
                info.textContent = prompts[phase];
              }
            }
            timer = setTimeout(frame, 95);
          } catch (e) {
            failed(e);
          }
        }
        frame();
      } catch (e) {
        failed(e);
      }
    };
  }
  return { mount, stop, reset, choice: () => result };
})();
