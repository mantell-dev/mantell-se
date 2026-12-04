(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const done = (step) => (step.dataset.state = "done");

  for (const list of document.querySelectorAll("[data-flow-steps]")) {
    const steps = [...list.querySelectorAll("[data-step]")];
    const interval = Number(list.dataset.interval) || 1100;
    let observer;

    // Steps light up one at a time, in order, up to the furthest step that has been on screen.
    let reached = -1;
    let next = 0;
    let timer = 0;

    const advance = () => {
      timer = 0;
      if (next > reached) return;
      done(steps[next]);
      next += 1;
      if (next < steps.length) timer = setTimeout(advance, interval);
      else observer?.disconnect();
    };

    const reach = (index) => {
      reached = Math.max(reached, index);
      if (!timer) advance();
    };

    if (reduceMotion) {
      steps.forEach(done);
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) reach(steps.indexOf(entry.target));
          }
        },
        { rootMargin: "0px 0px -20% 0px" },
      );
      steps.forEach((step) => observer.observe(step));
    }

    list.addEventListener("click", (event) => {
      const button = event.target instanceof Element && event.target.closest("[data-replay]");
      const step = button && button.closest("[data-step]");
      if (!step) return;
      if (step.dataset.state !== "done") {
        reach(steps.indexOf(step));
        return;
      }
      // Reset without transitions, then let the step light up again.
      step.dataset.reset = "";
      delete step.dataset.state;
      void step.offsetWidth;
      delete step.dataset.reset;
      done(step);
    });
  }
})();
