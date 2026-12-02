var depthInput = document.getElementById("depth");
var treeDiv = document.getElementById("tree");
var root = null;
var idCount = 0;
var leafIndex = 0;
var DEFAULT_LEAVES = [4, 2, 6, 9, 4, 3, 1, 9, 3, 4, 2, 8, 5, 1, 2, 8];

function makeTree(level, maxDepth, type) {
  var node = {
    id: idCount++,
    type: type,
    value: 0,
    left: null,
    right: null
  };

  if (level === maxDepth) {
    node.type = "leaf";
    node.value = DEFAULT_LEAVES[leafIndex] !== undefined
      ? DEFAULT_LEAVES[leafIndex]
      : 0;
    leafIndex++;
    return node;
  }

  var childType = type === "max" ? "min" : "max";
  node.left = makeTree(level + 1, maxDepth, childType);
  node.right = makeTree(level + 1, maxDepth, childType);
  return node;
}

function findNode(node, id) {
  if (!node) return null;
  if (node.id === id) return node;
  return findNode(node.left, id) || findNode(node.right, id);
}

// store x,y on each node
function setPositions(node, depth, x1, x2) {
  node.x = (x1 + x2) / 2;
  node.y = 40 + depth * 90;

  if (node.type === "leaf") return;

  var mid = (x1 + x2) / 2;
  setPositions(node.left, depth + 1, x1, mid);
  setPositions(node.right, depth + 1, mid, x2);
}

function drawNode(node) {
  var html = "";

  if (node.left) {
    html += '<line class="edge" x1="' + node.x + '" y1="' + node.y +
      '" x2="' + node.left.x + '" y2="' + node.left.y + '" />';
    html += drawNode(node.left);
  }
  if (node.right) {
    html += '<line class="edge" x1="' + node.x + '" y1="' + node.y +
      '" x2="' + node.right.x + '" y2="' + node.right.y + '" />';
    html += drawNode(node.right);
  }

  if (node.type === "leaf") {
    html += '<g class="node leaf" data-id="' + node.id +
      '" transform="translate(' + node.x + ',' + node.y + ')">' +
      '<rect x="-22" y="-16" width="44" height="32"></rect>' +
      '<text text-anchor="middle" dy="4">' + node.value + '</text></g>';
  } else {
    var label = node.type === "max" ? "MAX" : "MIN";
    html += '<g class="node ' + node.type + '" data-id="' + node.id +
      '" transform="translate(' + node.x + ',' + node.y + ')">' +
      '<circle r="22"></circle>' +
      '<text text-anchor="middle" dy="4">' + label + '</text></g>';
  }

  return html;
}

function draw() {
  var depth = parseInt(depthInput.value) || 3;
  if (depth < 1) depth = 1;
  if (depth > 4) depth = 4;
  depthInput.value = depth;

  var width = Math.max(600, 80 * Math.pow(2, depth));
  var height = 80 + depth * 90;

  setPositions(root, 0, 40, width - 40);

  treeDiv.innerHTML =
    '<svg width="' + width + '" height="' + height + '">' +
    drawNode(root) +
    "</svg>";

  var nodes = treeDiv.querySelectorAll(".node");
  for (var i = 0; i < nodes.length; i++) {
    nodes[i].onclick = function () {
      clicked(parseInt(this.getAttribute("data-id")));
    };
  }
}

function clicked(id) {
  var node = findNode(root, id);
  if (!node) return;

  if (node.type === "leaf") {
    var val = prompt("Leaf value:", node.value);
    if (val !== null && val !== "") {
      node.value = Number(val);
      draw();
    }
  } else {
    node.type = node.type === "max" ? "min" : "max";
    draw();
  }
}

function rebuild() {
  idCount = 0;
  leafIndex = 0;
  var depth = parseInt(depthInput.value) || 4;
  root = makeTree(0, depth, "max");
  draw();
}

depthInput.onchange = rebuild;
rebuild();

document.getElementById("Run").onclick = function () {
  draw();
  alphaBeta(root, -Infinity, Infinity);
};

function alphaBeta(node, alpha, beta) {
  if (node.type === "leaf") {
    var el = treeDiv.querySelector('.node[data-id="' + node.id + '"]');
    if (el) el.classList.add("visited");
    return node.value;
  }

  if (node.type === "max") {
    var value = -Infinity;
    value = Math.max(value, alphaBeta(node.left, alpha, beta));
    alpha = Math.max(alpha, value);
    if (beta <= alpha) {
      return value; // Beta cut-off
    }
    value = Math.max(value, alphaBeta(node.right, alpha, beta));
    return value;
  }
  else if (node.type === "min") {
    var value = Infinity;
    value = Math.min(value, alphaBeta(node.left, alpha, beta));
    beta = Math.min(beta, value);
    if (beta <= alpha) {
      return value; // Alpha cut-off
    }
    value = Math.min(value, alphaBeta(node.right, alpha, beta));
    return value;
  }
}