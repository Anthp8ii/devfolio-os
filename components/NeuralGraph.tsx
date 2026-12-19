
import React, { useEffect, useRef, useContext } from 'react';
import * as d3 from 'd3';
import { ThemeContext } from '../App';

interface Node extends d3.SimulationNodeDatum {
    id: string;
    group: number;
    label: string;
}

interface Link extends d3.SimulationLinkDatum<Node> {
    value: number;
}

const NeuralGraph: React.FC = () => {
    const svgRef = useRef<SVGSVGElement>(null);
    const themeContext = useContext(ThemeContext);

    const data: { nodes: Node[], links: Link[] } = {
        nodes: [
            { id: 'Anthony', group: 1, label: 'Anthony Pate II' },
            { id: 'React', group: 2, label: 'React' },
            { id: 'TypeScript', group: 2, label: 'TypeScript' },
            { id: 'NodeJS', group: 2, label: 'Node.js' },
            { id: 'DevOps', group: 3, label: 'DevOps' },
            { id: 'Docker', group: 3, label: 'Docker' },
            { id: 'Kubernetes', group: 3, label: 'Kubernetes' },
            { id: 'AI', group: 4, label: 'AI/ML' },
            { id: 'Gemini', group: 4, label: 'Gemini API' },
            { id: 'Cloud', group: 5, label: 'Cloud' },
            { id: 'GCP', group: 5, label: 'GCP' },
            { id: 'AWS', group: 5, label: 'AWS' },
            { id: 'Frontend', group: 2, label: 'Frontend' },
            { id: 'Backend', group: 2, label: 'Backend' },
        ],
        links: [
            { source: 'Anthony', target: 'React', value: 5 },
            { source: 'Anthony', target: 'TypeScript', value: 5 },
            { source: 'Anthony', target: 'DevOps', value: 4 },
            { source: 'Anthony', target: 'AI', value: 4 },
            { source: 'Anthony', target: 'Cloud', value: 4 },
            { source: 'React', target: 'Frontend', value: 3 },
            { source: 'TypeScript', target: 'Frontend', value: 3 },
            { source: 'NodeJS', target: 'Backend', value: 3 },
            { source: 'DevOps', target: 'Docker', value: 3 },
            { source: 'DevOps', target: 'Kubernetes', value: 3 },
            { source: 'AI', target: 'Gemini', value: 3 },
            { source: 'Cloud', target: 'GCP', value: 3 },
            { source: 'Cloud', target: 'AWS', value: 3 },
            { source: 'Frontend', target: 'Backend', value: 2 },
        ]
    };

    useEffect(() => {
        if (!svgRef.current) return;

        const width = 800;
        const height = 600;

        const svg = d3.select(svgRef.current)
            .attr('viewBox', [0, 0, width, height])
            .attr('width', '100%')
            .attr('height', '100%');

        svg.selectAll('*').remove();

        const simulation = d3.forceSimulation<Node>(data.nodes)
            .force('link', d3.forceLink<Node, Link>(data.links).id(d => d.id).distance(100))
            .force('charge', d3.forceManyBody().strength(-300))
            .force('center', d3.forceCenter(width / 2, height / 2));

        const link = svg.append('g')
            .attr('stroke', themeContext?.theme === 'dark' ? '#ffffff22' : '#00000011')
            .attr('stroke-opacity', 0.6)
            .selectAll('line')
            .data(data.links)
            .join('line')
            .attr('stroke-width', d => Math.sqrt(d.value));

        const node = svg.append('g')
            .selectAll('g')
            .data(data.nodes)
            .join('g')
            .call(d3.drag<SVGGElement, Node>()
                .on('start', dragstarted)
                .on('drag', dragged)
                .on('end', dragended) as any);

        node.append('circle')
            .attr('r', d => d.group === 1 ? 12 : 8)
            .attr('fill', d => {
                const colors = ['#6366f1', '#4f46e5', '#ec4899', '#10b981', '#f59e0b'];
                return colors[d.group - 1] || '#6366f1';
            })
            .attr('stroke', '#fff')
            .attr('stroke-width', 1.5)
            .attr('class', 'filter drop-shadow-lg');

        node.append('text')
            .attr('x', 12)
            .attr('y', 4)
            .text(d => d.label)
            .attr('font-size', '10px')
            .attr('font-weight', 'bold')
            .attr('fill', themeContext?.theme === 'dark' ? '#fff' : '#1e293b')
            .attr('font-family', 'Inter, sans-serif')
            .attr('pointer-events', 'none');

        simulation.on('tick', () => {
            link
                .attr('x1', d => (d.source as any).x)
                .attr('y1', d => (d.source as any).y)
                .attr('x2', d => (d.target as any).x)
                .attr('y2', d => (d.target as any).y);

            node
                .attr('transform', d => `translate(${d.x},${d.y})`);
        });

        function dragstarted(event: any) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
        }

        function dragged(event: any) {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
        }

        function dragended(event: any) {
            if (!event.active) simulation.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;
        }

        return () => simulation.stop();
    }, [themeContext?.theme]);

    return (
        <div className="w-full h-full bg-slate-950/20 backdrop-blur-sm rounded-3xl overflow-hidden border border-white/5 relative">
            <div className="absolute top-6 left-6 z-10">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">Neural Connectivity Graph</h3>
                <p className="text-[8px] font-mono text-white/30 uppercase mt-1">Force-Directed Skill Mapping v1.0</p>
            </div>
            <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        </div>
    );
};

export default NeuralGraph;
