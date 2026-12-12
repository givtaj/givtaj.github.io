// Share the public project URL even from a local preview.
(() => {
  const copy = document.querySelector("#copy");
  const label = copy.querySelector("span");
  const field = document.querySelector("#url");
  let reset;
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      clearTimeout(reset);
      label.textContent = "Copied";
      reset = setTimeout(() => { label.textContent = "Copy link"; }, 2200);
    } catch {
      field.hidden = false;
      field.focus();
      field.select();
    }
  });
  field.addEventListener("blur", () => { field.hidden = true; });
  field.addEventListener("keydown", event => {
    if (event.key === "Escape") copy.focus();
  });
})();
