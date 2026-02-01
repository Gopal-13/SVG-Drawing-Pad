document.addEventListener('DOMContentLoaded', () => {
    const svg = document.getElementById('drawArea');
    const clearBtn = document.getElementById('clearBtn');
    const undoBtn = document.getElementById('undoBtn');
    const colorPicker = document.getElementById('colorPicker');
    const widthSlider = document.getElementById('widthSlider');
    const status = document.getElementById('status');
    const count = document.getElementById('count');
    
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    
    let drawing = false;
    let currentPath = null;
    let allPaths = [];
    let points = [];
    
    updateCount();
    
    function getPoint(event) {
        const rect = svg.getBoundingClientRect();
        const scaleX = svg.width.baseVal.value / rect.width;
        const scaleY = svg.height.baseVal.value / rect.height;
        
        const x = (event.clientX - rect.left) * scaleX;
        const y = (event.clientY - rect.top) * scaleY;
        
        return { x, y };
    }
    
    function startDraw(event) {
        if (event.button !== 0) return;
        
        drawing = true;
        points = [];
        
        const start = getPoint(event);
        points.push([start.x, start.y]);
        
        currentPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        currentPath.setAttribute('fill', 'none');
        currentPath.setAttribute('stroke', colorPicker.value);
        currentPath.setAttribute('stroke-width', widthSlider.value);
        currentPath.setAttribute('stroke-linecap', 'round');
        
        svg.appendChild(currentPath);
        status.textContent = 'Drawing...';
        status.style.color = '#27ae60';
    }
    
    function moveDraw(event) {
        if (!drawing || !currentPath) return;
        
        const point = getPoint(event);
        points.push([point.x, point.y]);
        
        let pathData = `M ${points[0][0]} ${points[0][1]}`;
        
        for (let i = 1; i < points.length; i++) {
            pathData += ` L ${points[i][0]} ${points[i][1]}`;
        }
        
        currentPath.setAttribute('d', pathData);
    }
    
    function stopDraw() {
        if (!drawing) return;
        
        drawing = false;
        
        if (currentPath && points.length > 1) {
            allPaths.push({
                element: currentPath,
                points: [...points],
                color: colorPicker.value,
                width: widthSlider.value
            });
            updateCount();
        } else if (currentPath && points.length <= 1) {
            svg.removeChild(currentPath);
        }
        
        currentPath = null;
        points = [];
        
        status.textContent = 'Click inside box to start drawing';
        status.style.color = '#2c3e50';
    }
    
    function clearAll() {
        const paths = svg.querySelectorAll('path');
        paths.forEach(path => svg.removeChild(path));
        
        allPaths = [];
        updateCount();
        
        status.textContent = 'Canvas cleared';
        status.style.color = '#e74c3c';
        
        setTimeout(() => {
            status.textContent = 'Click inside box to start drawing';
            status.style.color = '#2c3e50';
        }, 1500);
    }
    
    function undoLast() {
        if (allPaths.length === 0) return;
        
        const last = allPaths.pop();
        svg.removeChild(last.element);
        updateCount();
        
        status.textContent = 'Last line removed';
        status.style.color = '#f39c12';
        
        setTimeout(() => {
            status.textContent = 'Click inside box to start drawing';
            status.style.color = '#2c3e50';
        }, 1500);
    }
    
    function updateCount() {
        count.textContent = allPaths.length;
        undoBtn.disabled = allPaths.length === 0;
    }
    
    svg.addEventListener('mousedown', startDraw);
    svg.addEventListener('mousemove', moveDraw);
    svg.addEventListener('mouseup', stopDraw);
    svg.addEventListener('mouseleave', stopDraw);
    
    svg.addEventListener('contextmenu', (event) => {
        event.preventDefault();
    });
    
    clearBtn.addEventListener('click', clearAll);
    undoBtn.addEventListener('click', undoLast);
    
    colorPicker.addEventListener('change', () => {
        if (currentPath) {
            currentPath.setAttribute('stroke', colorPicker.value);
        }
    });
    
    widthSlider.addEventListener('input', () => {
        if (currentPath) {
            currentPath.setAttribute('stroke-width', widthSlider.value);
        }
    });
    
    document.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === 'z') {
            event.preventDefault();
            undoLast();
        }
        
        if (event.key === 'Escape' && drawing) {
            stopDraw();
        }
        
        if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
            event.preventDefault();
            if (confirm('Clear drawing?')) {
                clearAll();
            }
        }
    });
    
    svg.addEventListener('touchstart', (event) => {
        event.preventDefault();
        const touch = event.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        svg.dispatchEvent(mouseEvent);
    });
    
    svg.addEventListener('touchmove', (event) => {
        event.preventDefault();
        const touch = event.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        svg.dispatchEvent(mouseEvent);
    });
    
    svg.addEventListener('touchend', (event) => {
        event.preventDefault();
        const mouseEvent = new MouseEvent('mouseup', {});
        svg.dispatchEvent(mouseEvent);
    });
    
    updateCount();
});