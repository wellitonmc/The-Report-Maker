import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { MindMapNode } from '../types';
import { ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

interface MindMapD3Props {
  data: MindMapNode;
}

export const MindMapD3: React.FC<MindMapD3Props> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const updateDimensions = () => {
      if (wrapperRef.current) {
        setDimensions({
          width: wrapperRef.current.clientWidth,
          height: wrapperRef.current.clientHeight || 600
        });
      }
    };

    window.addEventListener('resize', updateDimensions);
    updateDimensions();

    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (!data || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous render

    const width = dimensions.width;
    const height = dimensions.height;
    const margin = { top: 40, right: 120, bottom: 40, left: 120 };

    // Create hierarchy
    const root = d3.hierarchy<MindMapNode>(data);
    
    // Tree layout
    const treeLayout = d3.tree<MindMapNode>().size([height - margin.top - margin.bottom, width - margin.left - margin.right]);
    treeLayout(root);

    // Zoom behavior
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.5, 2])
        .on("zoom", (event) => {
          g.attr("transform", event.transform);
        });

    svg.call(zoom);

    // Links
    g.selectAll(".link")
      .data(root.links())
      .enter().append("path")
      .attr("class", "link")
      .attr("d", d3.linkHorizontal<any, any>()
        .x(d => d.y)
        .y(d => d.x)
      )
      .attr("fill", "none")
      .attr("stroke", "#cbd5e1") // slate-300
      .attr("stroke-width", 2);

    // Nodes
    const node = g.selectAll(".node")
      .data(root.descendants())
      .enter().append("g")
      .attr("class", d => "node" + (d.children ? " node--internal" : " node--leaf"))
      .attr("transform", d => `translate(${d.y},${d.x})`);

    // Node Circles
    node.append("circle")
      .attr("r", 6)
      .attr("fill", d => d.depth === 0 ? "#2563eb" : d.children ? "#3b82f6" : "#93c5fd") // different shades of blue
      .attr("stroke", "#fff")
      .attr("stroke-width", 2);

    // Node Labels
    node.append("text")
      .attr("dy", 3)
      .attr("x", d => d.children ? -10 : 10)
      .style("text-anchor", d => d.children ? "end" : "start")
      .text(d => d.data.name)
      .style("font-family", "sans-serif")
      .style("font-size", "12px")
      .style("font-weight", d => d.depth === 0 ? "bold" : "normal")
      .style("fill", "#1e293b") // slate-800
      .clone(true).lower()
      .attr("stroke", "white")
      .attr("stroke-width", 3);

  }, [data, dimensions]);

  const handleZoomIn = () => {
      d3.select(svgRef.current).transition().call(d3.zoom<SVGSVGElement, unknown>().scaleBy as any, 1.2);
  };

  const handleZoomOut = () => {
      d3.select(svgRef.current).transition().call(d3.zoom<SVGSVGElement, unknown>().scaleBy as any, 0.8);
  };

  const handleReset = () => {
      d3.select(svgRef.current).transition().call(d3.zoom<SVGSVGElement, unknown>().transform as any, d3.zoomIdentity.translate(120, 40));
  }

  return (
    <div className="relative w-full h-[600px] bg-slate-50 rounded-xl border border-slate-200 overflow-hidden" ref={wrapperRef}>
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
        <button onClick={handleZoomIn} className="p-2 bg-white rounded-lg shadow-sm hover:bg-slate-50 border border-slate-200 text-slate-600">
            <ZoomIn size={20} />
        </button>
        <button onClick={handleZoomOut} className="p-2 bg-white rounded-lg shadow-sm hover:bg-slate-50 border border-slate-200 text-slate-600">
            <ZoomOut size={20} />
        </button>
         <button onClick={handleReset} className="p-2 bg-white rounded-lg shadow-sm hover:bg-slate-50 border border-slate-200 text-slate-600">
            <RefreshCw size={20} />
        </button>
      </div>
      <svg ref={svgRef} width="100%" height="100%" className="cursor-move"></svg>
    </div>
  );
};