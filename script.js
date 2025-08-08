const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
let drawing = false;
let history = [];
let redoStack = [];

const upload = document.getElementById("upload");
const deleteImageBtn = document.getElementById("deleteImageBtn");

upload.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      saveState();
      deleteImageBtn.style.display = "inline";
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

deleteImageBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  upload.value = "";
  deleteImageBtn.style.display = "none";
  saveState();
});

// Draw Tool
let isDrawing = false;
document.getElementById("drawBtn").addEventListener("click", () => {
  canvas.onmousedown = (e) => {
    isDrawing = true;
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
  };
  canvas.onmousemove = (e) => {
    if (isDrawing) {
      ctx.lineTo(e.offsetX, e.offsetY);
      ctx.strokeStyle = document.getElementById("colorPicker").value;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };
  canvas.onmouseup = () => {
    if (isDrawing) {
      isDrawing = false;
      saveState();
    }
  };
});

// Undo / Redo
function saveState() {
  history.push(canvas.toDataURL());
  if (history.length > 20) history.shift();
  redoStack = [];
}

document.getElementById("undoBtn").addEventListener("click", () => {
  if (history.length > 1) {
    redoStack.push(history.pop());
    restoreState(history[history.length - 1]);
  }
});

document.getElementById("redoBtn").addEventListener("click", () => {
  if (redoStack.length) {
    const state = redoStack.pop();
    history.push(state);
    restoreState(state);
  }
});

function restoreState(state) {
  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  };
  img.src = state;
}

// Download
document.getElementById("downloadBtn").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "instafx-edited.png";
  link.href = canvas.toDataURL();
  link.click();
});

// Add Text
document.getElementById("addTextBtn").addEventListener("click", () => {
  const input = document.createElement("textarea");
  input.className = "text-box";
  input.style.left = "100px";
  input.style.top = "100px";
  document.body.appendChild(input);
  makeDraggable(input);

  input.addEventListener("blur", () => {
    ctx.font = `${input.style.fontWeight || "normal"} ${input.style.fontStyle || "normal"} ${input.style.textDecoration || ""} ${input.style.fontSize || "20px"} ${input.style.fontFamily || "Arial"}`;
    ctx.fillStyle = input.style.color || "black";
    if (input.style.backgroundColor !== "transparent") {
      ctx.fillStyle = input.style.backgroundColor;
      ctx.fillRect(parseInt(input.style.left), parseInt(input.style.top), input.clientWidth, input.clientHeight);
      ctx.fillStyle = input.style.color || "black";
    }
    ctx.textAlign = input.style.textAlign || "left";
    ctx.fillText(input.value, parseInt(input.style.left), parseInt(input.style.top) + 20);
    input.remove();
    saveState();
  });

  applyTextStyles(input);
});

function makeDraggable(el) {
  let offsetX, offsetY, isDown = false;
  el.addEventListener("mousedown", (e) => {
    isDown = true;
    offsetX = e.clientX - parseInt(el.style.left);
    offsetY = e.clientY - parseInt(el.style.top);
  });
  document.addEventListener("mousemove", (e) => {
    if (isDown) {
      el.style.left = e.clientX - offsetX + "px";
      el.style.top = e.clientY - offsetY + "px";
    }
  });
  document.addEventListener("mouseup", () => isDown = false);
}

function applyTextStyles(input) {
  const fontFamily = document.getElementById("fontFamily");
  const fontSize = document.getElementById("fontSize");
  const boldBtn = document.getElementById("boldBtn");
  const italicBtn = document.getElementById("italicBtn");
  const underlineBtn = document.getElementById("underlineBtn");
  const alignLeftBtn = document.getElementById("alignLeftBtn");
  const alignCenterBtn = document.getElementById("alignCenterBtn");
  const alignRightBtn = document.getElementById("alignRightBtn");
  const textColor = document.getElementById("textColor");
  const bgColor = document.getElementById("bgColor");

  fontFamily.addEventListener("change", () => input.style.fontFamily = fontFamily.value);
  fontSize.addEventListener("change", () => input.style.fontSize = fontSize.value + "px");
  boldBtn.addEventListener("click", () => input.style.fontWeight = input.style.fontWeight === "bold" ? "normal" : "bold");
  italicBtn.addEventListener("click", () => input.style.fontStyle = input.style.fontStyle === "italic" ? "normal" : "italic");
  underlineBtn.addEventListener("click", () => input.style.textDecoration = input.style.textDecoration === "underline" ? "none" : "underline");

  alignLeftBtn.addEventListener("click", () => input.style.textAlign = "left");
  alignCenterBtn.addEventListener("click", () => input.style.textAlign = "center");
  alignRightBtn.addEventListener("click", () => input.style.textAlign = "right");

  textColor.addEventListener("input", () => input.style.color = textColor.value);
  bgColor.addEventListener("input", () => input.style.backgroundColor = bgColor.value);
}
