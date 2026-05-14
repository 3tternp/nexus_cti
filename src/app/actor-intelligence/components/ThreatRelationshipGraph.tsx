'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GraphNode, GraphLink, buildGraphData } from '../data/actorData';
import { ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

interface ThreatRelationshipGraphProps {
  actorId: string;
}

interface SimNode extends GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface SimLink extends GraphLink {
  sourceNode: SimNode;
  targetNode: SimNode;
}

const NODE_COLORS: Record<string, string> = {
  actor: '#ef4444',
  campaign: '#f97316',
  ioc: '#3b82f6',
};

const NODE_SIZES: Record<string, number> = {
  actor: 22,
  campaign: 16,
  ioc: 12,
};

const TYPE_COLORS: Record<string, string> = {
  'Nation-State': '#ef4444',
  'eCrime': '#f97316',
  'Hacktivist': '#3b82f6',
  Active: '#ef4444',
  Dormant: '#f59e0b',
  Concluded: '#6b7280',
  IPv4: '#60a5fa',
  IPv6: '#818cf8',
  Domain: '#34d399',
  URL: '#a78bfa',
  SHA256: '#fb923c',
  MD5: '#f472b6',
  Email: '#facc15',
};

function runSimulation(nodes: SimNode[], links: SimLink[], width: number, height: number, iterations = 200) {
  const cx = width / 2;
  const cy = height / 2;
  const k = Math.sqrt((width * height) / nodes.length);

  for (let iter = 0; iter < iterations; iter++) {
    const alpha = 1 - iter / iterations;

    // Repulsion
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[j].x - nodes[i].x;
        const dy = nodes[j].y - nodes[i].y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (k * k) / dist * alpha * 1.5;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        nodes[i].vx -= fx;
        nodes[i].vy -= fy;
        nodes[j].vx += fx;
        nodes[j].vy += fy;
      }
    }

    // Attraction along links
    for (const link of links) {
      const dx = link.targetNode.x - link.sourceNode.x;
      const dy = link.targetNode.y - link.sourceNode.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const force = (dist - k * 1.2) * alpha * 0.3;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      link.sourceNode.vx += fx;
      link.sourceNode.vy += fy;
      link.targetNode.vx -= fx;
      link.targetNode.vy -= fy;
    }

    // Gravity toward center
    for (const node of nodes) {
      node.vx += (cx - node.x) * 0.01 * alpha;
      node.vy += (cy - node.y) * 0.01 * alpha;
    }

    // Apply velocity + damping
    for (const node of nodes) {
      node.x += node.vx * 0.8;
      node.y += node.vy * 0.8;
      node.vx *= 0.7;
      node.vy *= 0.7;
      // Clamp to bounds
      node.x = Math.max(40, Math.min(width - 40, node.x));
      node.y = Math.max(40, Math.min(height - 40, node.y));
    }
  }
}

export default function ThreatRelationshipGraph({ actorId }: ThreatRelationshipGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [simNodes, setSimNodes] = useState<SimNode[]>([]);
  const [simLinks, setSimLinks] = useState<SimLink[]>([]);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });

  const buildAndSimulate = useCallback(() => {
    const { nodes, links } = buildGraphData(actorId);
    const w = dimensions.width;
    const h = dimensions.height;
    const cx = w / 2;
    const cy = h / 2;

    const sNodes: SimNode[] = nodes.map((n, i) => ({
      ...n,
      x: n.type === 'actor' ? cx : cx + Math.cos((i / nodes.length) * Math.PI * 2) * 150,
      y: n.type === 'actor' ? cy : cy + Math.sin((i / nodes.length) * Math.PI * 2) * 150,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
    }));

    const sLinks: SimLink[] = links.map((l) => ({
      ...l,
      sourceNode: sNodes.find((n) => n.id === l.source)!,
      targetNode: sNodes.find((n) => n.id === l.target)!,
    })).filter((l) => l.sourceNode && l.targetNode);

    runSimulation(sNodes, sLinks, w, h, 300);
    setSimNodes(sNodes);
    setSimLinks(sLinks);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [actorId, dimensions]);

  useEffect(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width > 0) {
        setDimensions({ width: rect.width, height: Math.max(380, rect.height) });
      }
    }
  }, []);

  useEffect(() => {
    buildAndSimulate();
  }, [buildAndSimulate]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((z) => Math.max(0.4, Math.min(2.5, z - e.deltaY * 0.001)));
  };

  const getNodeColor = (node: SimNode) => {
    return TYPE_COLORS[node.group] || NODE_COLORS[node.type] || '#6b7280';
  };

  const isConnected = (nodeId: string) => {
    if (!hoveredNode) return true;
    if (nodeId === hoveredNode) return true;
    return simLinks.some(
      (l) => (l.sourceNode.id === hoveredNode && l.targetNode.id === nodeId) ||
             (l.targetNode.id === hoveredNode && l.sourceNode.id === nodeId)
    );
  };

  return (
    <div className="card-elevated overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Threat Relationship Graph</h3>
          <p className="text-2xs text-muted-foreground mt-0.5">Force-directed map of actor, IOC, and campaign relationships</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <ZoomIn size={14} />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.4, z - 0.2))}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <ZoomOut size={14} />
          </button>
          <button
            onClick={buildAndSimulate}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-5 py-2 border-b border-border/50 bg-muted/20">
        {[
          { type: 'actor', label: 'Actor', color: '#ef4444' },
          { type: 'campaign', label: 'Campaign', color: '#f97316' },
          { type: 'ioc', label: 'IOC', color: '#3b82f6' },
        ].map((item) => (
          <div key={item.type} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-2xs text-muted-foreground">{item.label}</span>
          </div>
        ))}
        <div className="ml-auto text-2xs text-muted-foreground">Drag to pan · Scroll to zoom · Hover to highlight</div>
      </div>

      <div
        ref={containerRef}
        className="relative bg-background/50"
        style={{ height: '420px', cursor: isDragging ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <svg
          ref={svgRef}
          width="100%"
          height="100%"
          style={{ display: 'block' }}
        >
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#374151" />
            </marker>
            {simNodes.map((node) => (
              <radialGradient key={`grad-${node.id}`} id={`grad-${node.id}`} cx="40%" cy="35%" r="60%">
                <stop offset="0%" stopColor={getNodeColor(node)} stopOpacity="0.9" />
                <stop offset="100%" stopColor={getNodeColor(node)} stopOpacity="0.4" />
              </radialGradient>
            ))}
          </defs>

          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Links */}
            {simLinks.map((link, i) => {
              const opacity = hoveredNode
                ? (link.sourceNode.id === hoveredNode || link.targetNode.id === hoveredNode ? 0.8 : 0.08)
                : 0.35;
              return (
                <g key={`link-${i}`}>
                  <line
                    x1={link.sourceNode.x}
                    y1={link.sourceNode.y}
                    x2={link.targetNode.x}
                    y2={link.targetNode.y}
                    stroke="#374151"
                    strokeWidth={hoveredNode && (link.sourceNode.id === hoveredNode || link.targetNode.id === hoveredNode) ? 1.5 : 1}
                    strokeOpacity={opacity}
                    strokeDasharray={link.label === 'uses' ? '4 3' : undefined}
                    markerEnd="url(#arrowhead)"
                  />
                </g>
              );
            })}

            {/* Nodes */}
            {simNodes.map((node) => {
              const r = NODE_SIZES[node.type] || 12;
              const connected = isConnected(node.id);
              const isHovered = hoveredNode === node.id;
              const color = getNodeColor(node);

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  style={{ cursor: 'pointer', opacity: connected ? 1 : 0.2 }}
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  {/* Glow ring for hovered */}
                  {isHovered && (
                    <circle r={r + 8} fill={color} fillOpacity={0.12} />
                  )}
                  {/* Pulse ring for actor node */}
                  {node.type === 'actor' && (
                    <circle r={r + 4} fill="none" stroke={color} strokeWidth={1} strokeOpacity={0.3} />
                  )}
                  {/* Main circle */}
                  <circle
                    r={r}
                    fill={`url(#grad-${node.id})`}
                    stroke={color}
                    strokeWidth={isHovered ? 2 : 1.5}
                    strokeOpacity={0.8}
                  />
                  {/* Label */}
                  <text
                    y={r + 12}
                    textAnchor="middle"
                    fontSize={node.type === 'actor' ? 10 : 9}
                    fill={isHovered ? '#f9fafb' : '#9ca3af'}
                    fontFamily="monospace"
                    fontWeight={node.type === 'actor' ? 'bold' : 'normal'}
                  >
                    {node.label.length > 18 ? node.label.slice(0, 16) + '…' : node.label}
                  </text>
                  {/* Type badge for actor */}
                  {node.type === 'actor' && (
                    <text
                      y={4}
                      textAnchor="middle"
                      fontSize={8}
                      fill="#f9fafb"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {node.label.slice(0, 3).toUpperCase()}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Hovered node tooltip */}
        {hoveredNode && (() => {
          const node = simNodes.find((n) => n.id === hoveredNode);
          if (!node) return null;
          return (
            <div className="absolute bottom-3 left-3 bg-card border border-border rounded-lg px-3 py-2 shadow-lg pointer-events-none">
              <p className="text-xs font-semibold text-foreground">{node.label}</p>
              <p className="text-2xs text-muted-foreground capitalize">{node.type} · {node.group}</p>
              {node.value !== undefined && (
                <p className="text-2xs text-primary font-mono-data">
                  {node.type === 'actor' ? `Risk: ${node.value}` : node.type === 'campaign' ? `${node.value} IOCs` : `Conf: ${node.value}%`}
                </p>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
