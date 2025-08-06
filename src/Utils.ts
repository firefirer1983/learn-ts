const canvas = document.querySelector('svg.canvas') as SVGSVGElement;

function clientToSVG(clientX: number, clientY: number):[number, number] {
	const pt = canvas.createSVGPoint();
	pt.x = clientX;
	pt.y = clientY;
    const matrix = canvas.getScreenCTM() as DOMMatrix
	const result = pt.matrixTransform(matrix.inverse());
	return [result.x, result.y];
}

export default canvas;
export { clientToSVG, canvas };
