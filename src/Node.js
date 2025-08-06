import { clientToSVG } from "./Utils.js";
const BOUNDARY_SIZE = 8;

const LEFT = 1;
const UP = 2;
const RIGHT = 4;
const DOWN = 8;

export default class Node {
	constructor(node) {
		const rect = node.getBoundingClientRect();
		[this.x, this.y] = clientToSVG(rect.left, rect.top);
		this.node = node;
		this.width = rect.width;
		this.height = rect.height;
		this.offsetX = 0;
		this.offsetY = 0;
		this.isDragging = false;
		this.resizingDir = null;
		this.parent = parent;
		this.prevX = null;
		this.prevY = null;
		this.isSelected = false;
		// 绑定事件处理函数，确保this指向正确
		this.handleMouseMove = this.onMouseMove.bind(this);
		this.handleMouseUp = this.onMouseUp.bind(this);
	}

	onMouseDown = (event) => {
		this.isDragging = true;
		this.isSelected = true;
		this.resizingDir = this.getResizingDirection(event);
		const [x, y] = clientToSVG(event.clientX, event.clientY);
		this.prevX = x;
		this.prevY = y;
		this.offsetX = x - this.x;
		this.offsetY = y - this.y;

		// 在document上添加全局监听器
		document.addEventListener("mousemove", this.handleMouseMove);
		document.addEventListener("mouseup", this.handleMouseUp);

		event.preventDefault();
	};

	onMouseUp = (event) => {
		this.isDragging = false;
		this.resizingDir = null;
		this.offsetX = 0;
		this.offsetY = 0;

		// 移除document上的全局监听器
		document.removeEventListener("mousemove", this.handleMouseMove);
		document.removeEventListener("mouseup", this.handleMouseUp);

		event.preventDefault();
	};

	onMouseMove = (event) => {
		if (!this.isDragging) {
			return;
		}
		if (this.resizingDir) {
			console.log("Resizing");
			this.resizeTo(event);
		} else {
			console.log("Moving");
			const [x, y] = clientToSVG(event.clientX, event.clientY);
			this.moveTo(x - this.offsetX, y - this.offsetY);
		}
		event.preventDefault();
	};

	resizeWidth = (size) => {
		this.width = this.width + size;
		if (this.width < 1) {
			this.width = 1;
		}
		this.node.setAttribute("width", this.width);
	};

	resizeHeight = (size) => {
		this.height = this.height + size;
		if (this.height < 1) {
			this.height = 1;
		}
		this.node.setAttribute("height", this.height);
	};

	resizeTo = (event) => {
		const [x, y] = clientToSVG(event.clientX, event.clientY);
		switch (this.resizingDir) {
			case UP | RIGHT:
				console.log("UP & RIGHT");
				this.resizeWidth(x - this.prevX);
				this.resizeHeight(y - this.prevY);
				break;
			case DOWN | RIGHT:
				console.log("DOWN & RIGHT");
				this.resizeWidth(x - this.prevX);
				this.resizeHeight(y - this.prevY);
				break;
			case DOWN | LEFT:
				this.resizeWidth(this.prevX - x);
				this.resizeHeight(y - this.prevY);
				this.moveTo(x, this.y);
				console.log("DOWN & LEFT");
				break;
			case UP | LEFT:
				this.resizeWidth(this.x - x);
				this.resizeHeight(this.y - y);
				this.moveTo(x, y);
				console.log("UP & LEFT");
				break;
			case UP:
				this.resizeHeight(this.y - y);
				this.moveTo(this.x, y);
				console.log("UP");
				break;
			case RIGHT:
				this.resizeWidth(x - this.prevX);
				console.log("RIGHT");
				break;
			case DOWN:
				this.resizeHeight(y - this.prevY);
				console.log("DOWN");
				break;
			case LEFT:
				this.resizeWidth(this.prevX - x);
				this.moveTo(x, this.y);
				console.log("LEFT");
				break;
		}
		this.prevX = x;
		this.prevY = y;
	};

	moveTo = (x, y) => {
		[this.x, this.y] = [x, y];
		this.node.setAttribute("x", this.x);
		this.node.setAttribute("y", this.y);
	};

	getEdgeOnFlags = (event) => {
		const [x, y] = clientToSVG(event.clientX, event.clientY);
		console.log(`${y} ${this.y} ${this.y + BOUNDARY_SIZE}`);
		const [right, bottom] = [this.x + this.width, this.y + this.height];
		const isLeft = x >= this.x && x <= this.x + BOUNDARY_SIZE;
		const isTop = y >= this.y && y <= this.y + BOUNDARY_SIZE;
		const isBottom = y <= bottom && y >= bottom - BOUNDARY_SIZE;
		const isRight = x <= right && x >= right - BOUNDARY_SIZE;
		console.log([isLeft, isTop, isRight, isBottom]);
		return [isLeft, isTop, isRight, isBottom];
	};

	isOnBorder = (event) => {
		const flags = this.getEdgeOnFlags(event);
		if (!this.getResizingDirection(event)) {
			return false;
		}
		return flags.some((x) => x);
	};

	getResizingDirection = (event) => {
		const [left, top, right, bottom] = this.getEdgeOnFlags(event);
		if (top && left) {
			console.log("TOP | LEFT");
			return UP | LEFT;
		} else if (top && right) {
			console.log("TOP | RIGHT");
			return UP | RIGHT;
		} else if (bottom && left) {
			console.log("BOTTOM | LEFT");
			return DOWN | LEFT;
		} else if (bottom && right) {
			console.log("BOTTOM | RIGHT");
			return DOWN | RIGHT;
		} else if (top) {
			console.log("TOP");
			return UP;
		} else if (left) {
			console.log("LEFT");
			return LEFT;
		} else if (bottom) {
			console.log("BOTTOM");
			return DOWN;
		} else if (right) {
			console.log("RIGHT");
			return RIGHT;
		}
		console.log("NO DIR");
		return null;
	};
}

export { clientToSVG };
