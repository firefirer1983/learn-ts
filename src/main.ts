import Node from "./Node.js";
import canvas from "./Utils.js";

function main() {
	const nodes: NodeListOf<SVGRectElement> = canvas.querySelectorAll(":scope > *");
	nodes.forEach((htmlNode: SVGRectElement) => {
		const node = new Node(htmlNode);
		htmlNode.addEventListener("mousedown", node.onMouseDown);
	});
}

main();
