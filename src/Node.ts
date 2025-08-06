import { clientToSVG } from "./Utils.js";
const BOUNDARY_SIZE = 8;

const LEFT = 1;
const UP = 2;
const RIGHT = 4;
const DOWN = 8;

type EventHandler = (event: UIEvent) => void

export default class Node {
    node: SVGRectElement
    offsetX: number = 0
    offsetY: number = 0
    isDragging: boolean = false
    resizingDir: number | null = null
    isActive = false
    prevX: number 
    prevY: number 
    handleMouseMove: EventHandler 
    handleMouseUp: EventHandler 
	constructor(node: SVGRectElement) {
		this.node = node;
        this.handleMouseMove = this.onMouseMove.bind(this)
        this.handleMouseUp = this.onMouseUp.bind(this)
		// 绑定事件处理函数，确保this指向正确
	}

	get pos(): [number, number] {
		const rect = this.node.getBoundingClientRect()
		return [rect.x, rect.y]
	}
	get size(): [number, number] {
		const rect = this.node.getBoundingClientRect()
		return [rect.width, rect.height]
	}

	onMouseDown = (event: MouseEvent) => {
		this.isDragging = true;
		this.isActive = true;
		this.resizingDir = this.getResizingDirection(event);
		const [x, y] = clientToSVG(event.clientX, event.clientY);
		const [currentX, currentY] = this.pos
		this.prevX = x;
		this.prevY = y;
		this.offsetX = x - currentX;
		this.offsetY = y - currentY;

		// 在document上添加全局监听器
		document.addEventListener("mousemove", this.handleMouseMove);
		document.addEventListener("mouseup", this.handleMouseUp);

		event.preventDefault();
	};

	onMouseUp = (event: MouseEvent) => {
		this.isDragging = false;
		this.resizingDir = null;
		this.offsetX = 0;
		this.offsetY = 0;

		// 移除document上的全局监听器
		document.removeEventListener("mousemove", this.handleMouseMove);
		document.removeEventListener("mouseup", this.handleMouseUp);

		event.preventDefault();
	};

	onMouseMove = (event: MouseEvent) => {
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

	resizeWidth = (size: number) => {
		let [currentWidth, _] = this.size
		currentWidth = currentWidth + size;
		if (currentWidth < 1) {
			currentWidth = 1;
		}
		this.node.setAttribute("width", currentWidth.toString());
	};

	resizeHeight = (size: number) => {
		let [_, currentHeight]  = this.size
		if (currentHeight < 1) {
			currentHeight = 1;
		}
		this.node.setAttribute("height", currentHeight.toString());
	};

	resizeTo = (event: MouseEvent) => {
		const [x, y] = clientToSVG(event.clientX, event.clientY);
		const [currentX, currentY] = this.pos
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
				this.moveTo(x, currentX);
				console.log("DOWN & LEFT");
				break;
			case UP | LEFT:
				this.resizeWidth(currentX - x);
				this.resizeHeight(currentY - y);
				this.moveTo(x, y);
				console.log("UP & LEFT");
				break;
			case UP:
				this.resizeHeight(currentY - y);
				this.moveTo(currentX, y);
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
				this.moveTo(x, currentY);
				console.log("LEFT");
				break;
		}
		this.prevX = x;
		this.prevY = y;
	};

	moveTo = (x: number, y: number) => {
		this.node.setAttribute("x", x.toString());
		this.node.setAttribute("y", y.toString());
	};

	getEdgeOnFlags = (event: MouseEvent) => {
		const [x, y] = clientToSVG(event.clientX, event.clientY);
		const [currentX, currentY] = this.pos
		const [currentWidth, currentHeight] = this.size		
		console.log(`${y} ${currentY} ${currentY + BOUNDARY_SIZE}`);
		const [right, bottom] = [currentX + currentWidth, currentY + currentHeight];
		const isLeft = x >= currentX && x <= currentX + BOUNDARY_SIZE;
		const isTop = y >= currentY && y <= currentY + BOUNDARY_SIZE;
		const isBottom = y <= bottom && y >= bottom - BOUNDARY_SIZE;
		const isRight = x <= right && x >= right - BOUNDARY_SIZE;
		console.log([isLeft, isTop, isRight, isBottom]);
		return [isLeft, isTop, isRight, isBottom];
	};

	isOnBorder = (event: MouseEvent) => {
		const flags = this.getEdgeOnFlags(event);
		if (!this.getResizingDirection(event)) {
			return false;
		}
		return flags.some((x) => x);
	};

	getResizingDirection = (event: MouseEvent) => {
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
