const canvas = document.querySelector("canvas"),
  toolBtns = document.querySelectorAll(".tool"),
  fillColor = document.querySelector("#fillColor"),
  sizeSlider = document.querySelector("#sizeSlider"),
  colorBtns = document.querySelectorAll(".colors .option"),
  colorPicker = document.querySelector("#colorPicker"),
  clearCanvas = document.querySelector(".clearCanvas"),
  saveImage = document.querySelector(".saveImg"),
  ctx = canvas.getContext("2d");

const undoButton = document.getElementById("undo");
const redoButton = document.getElementById("redo");

let prevMouseX,
  prevMouseY,
  snapshot,
  isDrawing = false,
  selectedTool = "pencil",
  brushWidth = 5,
  selectedColor = "#212121";

let history = [],
  historyStep = -1;

const setCanvasBackground = () => {
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = selectedColor;
};

window.addEventListener("load", () => {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  setCanvasBackground();
});

toolBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".options .active")?.classList.remove("active");
    btn.classList.add("active");
    selectedTool = btn.id;
  });
});

sizeSlider.addEventListener("change", () => (brushWidth = sizeSlider.value));

colorBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".colors .selected")?.classList.remove("selected");
    btn.classList.add("selected");
    selectedColor = window.getComputedStyle(btn).getPropertyValue("background-color");
  });
});

colorPicker.addEventListener("change", () => {
  colorPicker.parentElement.style.background = colorPicker.value;
  colorPicker.parentElement.click();
});

const startDraw = (e) => {
  isDrawing = true;
  prevMouseX = e.offsetX;
  prevMouseY = e.offsetY;
  ctx.beginPath();
  ctx.lineWidth = brushWidth;
  ctx.strokeStyle = selectedColor;
  ctx.fillStyle = selectedColor;
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
};

const drawRect = (e) => {
  const width = e.offsetX - prevMouseX;
  const height = e.offsetY - prevMouseY;
  fillColor.checked
    ? ctx.fillRect(prevMouseX, prevMouseY, width, height)
    : ctx.strokeRect(prevMouseX, prevMouseY, width, height);
};

const drawSquare = (e) => {
  const size = Math.max(Math.abs(e.offsetX - prevMouseX), Math.abs(e.offsetY - prevMouseY));
  const width = e.offsetX < prevMouseX ? -size : size;
  const height = e.offsetY < prevMouseY ? -size : size;
  fillColor.checked
    ? ctx.fillRect(prevMouseX, prevMouseY, width, height)
    : ctx.strokeRect(prevMouseX, prevMouseY, width, height);
};

const drawCircle = (e) => {
  ctx.beginPath();
  let radius = Math.sqrt(Math.pow(e.offsetX - prevMouseX, 2) + Math.pow(e.offsetY - prevMouseY, 2));
  ctx.arc(prevMouseX, prevMouseY, radius, 0, 2 * Math.PI);
  fillColor.checked ? ctx.fill() : ctx.stroke();
};

const drawTriangle = (e) => {
  ctx.beginPath();
  ctx.moveTo(prevMouseX, prevMouseY);
  ctx.lineTo(e.offsetX, e.offsetY);
  ctx.lineTo(prevMouseX * 2 - e.offsetX, e.offsetY);
  ctx.closePath();
  fillColor.checked ? ctx.fill() : ctx.stroke();
};

const drawLine = (e) => {
  ctx.beginPath();
  ctx.moveTo(prevMouseX, prevMouseY);
  ctx.lineTo(e.offsetX, e.offsetY);
  ctx.stroke();
};

const drawArrow = (e) => {
  const headlen = 15;
  const dx = e.offsetX - prevMouseX;
  const dy = e.offsetY - prevMouseY;
  const angle = Math.atan2(dy, dx);
  ctx.beginPath();
  ctx.moveTo(prevMouseX, prevMouseY);
  ctx.lineTo(e.offsetX, e.offsetY);
  ctx.lineTo(
    e.offsetX - headlen * Math.cos(angle - Math.PI / 6),
    e.offsetY - headlen * Math.sin(angle - Math.PI / 6)
  );
  ctx.moveTo(e.offsetX, e.offsetY);
  ctx.lineTo(
    e.offsetX - headlen * Math.cos(angle + Math.PI / 6),
    e.offsetY - headlen * Math.sin(angle + Math.PI / 6)
  );
  ctx.stroke();
};

const drawPolygon = (e, sides) => {
  const centerX = prevMouseX;
  const centerY = prevMouseY;
  const radius = Math.sqrt(Math.pow(e.offsetX - centerX, 2) + Math.pow(e.offsetY - centerY, 2));

  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  fillColor.checked ? ctx.fill() : ctx.stroke();
};

const drawing = (e) => {
  if (!isDrawing) return;
  ctx.putImageData(snapshot, 0, 0);
  if (selectedTool === "brush" || selectedTool === "pencil") {
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
  } else if (selectedTool === "eraser") {
    ctx.strokeStyle = "#fff";
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
  } else if (selectedTool === "rectangle") drawRect(e);
  else if (selectedTool === "square") drawSquare(e);
  else if (selectedTool === "circle") drawCircle(e);
  else if (selectedTool === "triangle") drawTriangle(e);
  else if (selectedTool === "line") drawLine(e);
  else if (selectedTool === "arrow") drawArrow(e);
  else if (selectedTool === "pentagon") drawPolygon(e, 5);
  else if (selectedTool === "hexagon") drawPolygon(e, 6);
};

const stopDraw = () => {
  if (!isDrawing) return;
  isDrawing = false;
  history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  historyStep++;
};

undoButton.addEventListener("click", () => {
  if (historyStep > 0) {
    historyStep--;
    ctx.putImageData(history[historyStep], 0, 0);
  }
});

redoButton.addEventListener("click", () => {
  if (historyStep < history.length - 1) {
    historyStep++;
    ctx.putImageData(history[historyStep], 0, 0);
  }
});

clearCanvas.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  setCanvasBackground();
  history = [];
  historyStep = -1;
});

saveImage.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = `drawing-${Date.now()}.png`;
  link.href = canvas.toDataURL();
  link.click();
});

canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mousemove", drawing);
canvas.addEventListener("mouseup", stopDraw);
window.addEventListener("load", () => {
  const canvasContainer = document.querySelector(".drawingArea");
  canvas.width = canvasContainer.clientWidth;
  canvas.height = canvasContainer.clientHeight;
  setCanvasBackground();
});
