import { useEffect, useMemo, useRef, useState } from 'react';
import { formatDaysLeftLabel, getDaysLeft } from '@globalintern/shared';
import { useProgramStore } from '../../store/useProgramStore';
import './GlobeSection.css';

interface GlobeDestination {
    name: string;
    flag: string;
    lat: number;
    lon: number;
    program: string;
    count: number;
    nextDeadline: string;
}

const LAND_POLYGONS: [number, number][][] = [
    // North America
    [[70,-165],[71,-156],[70,-130],[68,-110],[63,-92],[60,-78],[53,-56],[45,-62],[41,-70],[35,-75],[25,-80],[29,-90],[26,-97],[19,-96],[15,-87],[9,-79],[8,-77],[15,-93],[21,-105],[32,-117],[40,-124],[49,-125],[58,-136],[60,-148],[55,-162],[62,-165],[66,-168]],
    // Greenland
    [[60,-44],[68,-52],[76,-68],[82,-35],[78,-18],[70,-22],[64,-39]],
    // South America
    [[11,-74],[10,-62],[5,-52],[0,-50],[-6,-35],[-15,-39],[-23,-42],[-34,-53],[-42,-64],[-54,-68],[-53,-74],[-42,-74],[-30,-71],[-18,-71],[-5,-81],[3,-78]],
    // Europe + Eurasia
    [[36,-9],[43,-9],[44,-2],[48,-5],[51,2],[54,8],[58,6],[63,5],[70,20],[70,30],[68,45],[69,65],[73,85],[75,110],[71,140],[66,172],[60,164],[52,156],[54,140],[45,135],[38,128],[35,129],[39,122],[32,121],[22,114],[20,106],[10,106],[2,103],[8,98],[16,96],[22,90],[15,80],[8,77],[20,72],[25,62],[26,56],[30,48],[28,35],[32,34],[36,36],[37,27],[40,26],[41,29],[38,22],[40,19],[45,13],[44,8],[41,2],[36,-5]],
    // UK & Ireland
    [[50,-5],[54,-5],[58,-6],[58,-2],[53,1],[51,1]],
    // Africa
    [[35,-6],[37,10],[32,15],[31,32],[22,37],[12,44],[11,51],[2,45],[-10,40],[-25,33],[-34,25],[-34,18],[-22,14],[-12,13],[-4,10],[4,9],[5,-4],[10,-15],[20,-17],[28,-13]],
    // Japan
    [[31,130],[34,132],[36,136],[40,140],[44,144],[42,141],[37,141],[34,136]],
    // Australia
    [[-12,131],[-12,136],[-15,141],[-11,142],[-20,149],[-28,153],[-37,150],[-38,141],[-34,135],[-32,125],[-34,115],[-22,114],[-16,123]],
    // Indonesia / Borneo / Sumatra
    [[5,95],[0,104],[-6,106],[-8,114],[-6,112],[-2,104]],
    [[4,118],[1,118],[-3,115],[-3,110],[2,109]]
];

const ARCS: [string, string][] = [
    ['Japan', 'Switzerland'],
    ['Switzerland', 'United States'],
    ['United States', 'Canada'],
    ['Japan', 'Singapore'],
    ['Germany', 'United Kingdom']
];

function toRad(deg: number): number {
    return (deg * Math.PI) / 180;
}

function projectPoint(lat: number, lon: number, viewLon: number, viewLat: number) {
    const phi = toRad(lat);
    const lam = toRad(lon - viewLon);
    const tilt = toRad(viewLat);

    const x0 = Math.cos(phi) * Math.sin(lam);
    const y0 = Math.sin(phi);
    const z0 = Math.cos(phi) * Math.cos(lam);

    const y1 = y0 * Math.cos(tilt) - z0 * Math.sin(tilt);
    const z1 = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);

    return { x: x0, y: -y1, z: z1 };
}

function shortCountryLabel(name: string): string {
    if (name === 'United States') return 'USA';
    if (name === 'United Kingdom') return 'UK';
    return name;
}

export default function GlobeSection() {
    const programs = useProgramStore((s) => s.programs);

    const destinations = useMemo<GlobeDestination[]>(() => {
        const byCountry = new Map<string, typeof programs>();
        for (const p of programs) {
            if (p.country === 'Global' || p.country === 'Global (Remote)' || p.country.includes('Multi-country')) {
                continue;
            }
            const existing = byCountry.get(p.country) ?? [];
            existing.push(p);
            byCountry.set(p.country, existing);
        }

        const list: GlobeDestination[] = [];
        for (const [country, items] of byCountry.entries()) {
            const avgLat = items.reduce((sum, p) => sum + p.lat, 0) / items.length;
            const avgLng = items.reduce((sum, p) => sum + p.lng, 0) / items.length;

            const sorted = [...items].sort((a, b) => {
                const da = getDaysLeft(a.deadline, a.rolling);
                const db = getDaysLeft(b.deadline, b.rolling);
                if (da === null && db === null) return 0;
                if (da === null) return 1;
                if (db === null) return -1;
                return da - db;
            });
            const lead = sorted[0];
            const days = getDaysLeft(lead.deadline, lead.rolling);

            list.push({
                name: country,
                flag: lead.countryFlag,
                lat: avgLat,
                lon: avgLng,
                program: items.length === 1 ? lead.name : `${lead.name} +${items.length - 1} more`,
                count: items.length,
                nextDeadline: formatDaysLeftLabel(days)
            });
        }

        return list.sort((a, b) => b.count - a.count);
    }, [programs]);

    const [selectedCountry, setSelectedCountry] = useState<string>('Japan');
    const activeCountry = useMemo(() => {
        if (destinations.some((d) => d.name === selectedCountry)) return selectedCountry;
        return destinations[0]?.name ?? '';
    }, [destinations, selectedCountry]);

    const [tooltipState, setTooltipState] = useState<{
        dest: GlobeDestination;
        x: number;
        y: number;
    } | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
    const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
    const axisLonRef = useRef<HTMLSpanElement | null>(null);
    const axisLatRef = useRef<HTMLSpanElement | null>(null);

    const activeCountryRef = useRef(activeCountry);
    useEffect(() => {
        activeCountryRef.current = activeCountry;
    }, [activeCountry]);

    const cameraRef = useRef({
        viewLon: 138.25,
        viewLat: 26.0,
        targetLon: 138.25,
        targetLat: 26.0,
        hasTarget: false,
        isDragging: false,
        isHovering: false,
        dragLastX: 0,
        dragLastY: 0
    });

    const handleSelectCountry = (dest: GlobeDestination) => {
        setSelectedCountry(dest.name);
        const cam = cameraRef.current;
        cam.targetLon = dest.lon;
        cam.targetLat = Math.max(-55, Math.min(55, dest.lat));
        cam.hasTarget = true;

        const cardEl = cardRefs.current[dest.name];
        if (cardEl) {
            cardEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
        }
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let rafId = 0;

        const updateAxisReadout = () => {
            const cam = cameraRef.current;
            if (axisLonRef.current) {
                const normLon = ((cam.viewLon + 180) % 360 + 360) % 360 - 180;
                axisLonRef.current.textContent = `${Math.abs(normLon).toFixed(1)}° ${normLon >= 0 ? 'E' : 'W'}`;
            }
            if (axisLatRef.current) {
                axisLatRef.current.textContent = `${Math.abs(cam.viewLat).toFixed(1)}° ${cam.viewLat >= 0 ? 'N' : 'S'}`;
            }
        };

        const renderGlobe = () => {
            const cam = cameraRef.current;
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = Math.max(200, Math.round(rect.width));
            const h = Math.max(200, Math.round(rect.height));

            if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
                canvas.width = w * dpr;
                canvas.height = h * dpr;
            }

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2;
            const R = Math.min(w, h) * 0.465;

            const drawGreatCirclePath = (
                pts: { x: number; y: number; z: number }[],
                color: string,
                width: number,
                dash?: number[]
            ) => {
                ctx.save();
                ctx.strokeStyle = color;
                ctx.lineWidth = width;
                if (dash) ctx.setLineDash(dash);
                ctx.beginPath();
                let penDown = false;
                for (let i = 0; i < pts.length; i++) {
                    const p = pts[i];
                    if (p.z >= 0) {
                        const sx = cx + p.x * R;
                        const sy = cy + p.y * R;
                        if (!penDown) {
                            ctx.moveTo(sx, sy);
                            penDown = true;
                        } else {
                            ctx.lineTo(sx, sy);
                        }
                    } else {
                        penDown = false;
                    }
                }
                ctx.stroke();
                ctx.restore();
            };

            // Ocean sphere gradient
            const oceanGrad = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.32, R * 0.08, cx, cy, R);
            oceanGrad.addColorStop(0, '#1E1B3A');
            oceanGrad.addColorStop(0.55, '#0F1020');
            oceanGrad.addColorStop(1, '#06060C');

            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.fillStyle = oceanGrad;
            ctx.fill();
            ctx.clip();

            // Subtle 30-deg graticule grid
            for (let lat = -60; lat <= 60; lat += 30) {
                if (lat === 0) continue;
                const latPts = [];
                for (let ln = -180; ln <= 180; ln += 6) {
                    latPts.push(projectPoint(lat, ln, cam.viewLon, cam.viewLat));
                }
                drawGreatCirclePath(latPts, 'rgba(148, 163, 184, 0.11)', 0.75);
            }
            for (let lon = -150; lon <= 180; lon += 30) {
                if (lon === 0) continue;
                const lonPts = [];
                for (let lt = -90; lt <= 90; lt += 5) {
                    lonPts.push(projectPoint(lt, lon, cam.viewLon, cam.viewLat));
                }
                drawGreatCirclePath(lonPts, 'rgba(148, 163, 184, 0.11)', 0.75);
            }

            // Continents
            for (const poly of LAND_POLYGONS) {
                const projected = [];
                let anyFront = false;
                for (let i = 0; i < poly.length; i++) {
                    const pr = projectPoint(poly[i][0], poly[i][1], cam.viewLon, cam.viewLat);
                    if (pr.z > -0.15) anyFront = true;
                    projected.push(pr);
                }
                if (!anyFront) continue;

                ctx.beginPath();
                for (let j = 0; j < projected.length; j++) {
                    const p = projected[j];
                    const px = cx + p.x * R;
                    const py = cy + p.y * R;
                    if (j === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fillStyle = 'rgba(99, 102, 241, 0.22)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(192, 132, 252, 0.38)';
                ctx.lineWidth = 1;
                ctx.stroke();
            }

            // Horizontal Equatorial Axis (lat = 0 deg) in Cyan #38BDF8
            const eqPts = [];
            for (let eLon = -180; eLon <= 180; eLon += 4) {
                eqPts.push(projectPoint(0, eLon, cam.viewLon, cam.viewLat));
            }
            drawGreatCirclePath(eqPts, 'rgba(56, 189, 248, 0.65)', 1.5, [5, 4]);

            // Vertical Prime Meridian Axis (lon = 0 deg) in Violet #A855F7
            const pmPts = [];
            for (let pLat = -90; pLat <= 90; pLat += 4) {
                pmPts.push(projectPoint(pLat, 0, cam.viewLon, cam.viewLat));
            }
            drawGreatCirclePath(pmPts, 'rgba(168, 85, 247, 0.68)', 1.5, [5, 4]);

            // 3D Polar Axis Spindle (North Pole to South Pole)
            const nPole = projectPoint(90, 0, cam.viewLon, cam.viewLat);
            const sPole = projectPoint(-90, 0, cam.viewLon, cam.viewLat);
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(cx + nPole.x * R, cy + nPole.y * R);
            ctx.lineTo(cx + sPole.x * R, cy + sPole.y * R);
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
            ctx.lineWidth = 1.25;
            ctx.setLineDash([3, 3]);
            ctx.stroke();
            ctx.restore();

            // Pole dots
            for (const pole of [nPole, sPole]) {
                if (pole.z >= -0.1) {
                    ctx.beginPath();
                    ctx.arc(cx + pole.x * R, cy + pole.y * R, 3.5, 0, Math.PI * 2);
                    ctx.fillStyle = '#C084FC';
                    ctx.fill();
                }
            }

            // Great-circle connection arcs
            ARCS.forEach((pair, idx) => {
                const a = destinations.find((d) => d.name === pair[0]);
                const b = destinations.find((d) => d.name === pair[1]);
                if (!a || !b) return;
                const arcPts = [];
                const steps = 28;
                for (let s = 0; s <= steps; s++) {
                    const t = s / steps;
                    const lat = a.lat + (b.lat - a.lat) * t + Math.sin(t * Math.PI) * 8;
                    const dLon = ((b.lon - a.lon + 540) % 360) - 180;
                    const lon = a.lon + dLon * t;
                    arcPts.push(projectPoint(lat, lon, cam.viewLon, cam.viewLat));
                }
                drawGreatCirclePath(
                    arcPts,
                    idx % 2 === 0 ? 'rgba(255, 90, 0, 0.42)' : 'rgba(56, 189, 248, 0.36)',
                    1.2
                );
            });

            // Inner Aurora atmosphere rim
            const rimGrad = ctx.createRadialGradient(cx, cy, R * 0.78, cx, cy, R);
            rimGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
            rimGrad.addColorStop(1, 'rgba(168, 85, 247, 0.24)');
            ctx.fillStyle = rimGrad;
            ctx.fillRect(0, 0, w, h);

            ctx.restore();

            // Outer sphere border
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
            ctx.lineWidth = 1.25;
            ctx.stroke();

            // Update 3D-projected HTML pins
            for (const dest of destinations) {
                const el = pinRefs.current[dest.name];
                if (!el) continue;
                const p = projectPoint(dest.lat, dest.lon, cam.viewLon, cam.viewLat);
                const isSelected = dest.name === activeCountryRef.current;

                if (p.z < 0.22) {
                    el.style.opacity = '0';
                    el.style.pointerEvents = 'none';
                } else {
                    const fade = Math.min(1, (p.z - 0.22) / 0.25);
                    el.style.opacity = String(fade);
                    el.style.pointerEvents = 'auto';
                    el.style.left = `${cx + p.x * R}px`;
                    el.style.top = `${cy + p.y * R}px`;
                    el.style.background = isSelected ? 'rgba(255, 90, 0, 0.28)' : 'rgba(15, 15, 24, 0.86)';
                    el.style.border = isSelected ? '1px solid #FF5A00' : '1px solid rgba(168, 85, 247, 0.42)';
                    el.style.boxShadow = isSelected
                        ? '0 0 16px rgba(255, 90, 0, 0.45)'
                        : '0 4px 12px rgba(0, 0, 0, 0.5)';
                    el.style.transform = `translate(-50%, -50%) scale(${isSelected ? '1.08' : '0.96'})`;
                    el.style.zIndex = isSelected ? '20' : String(Math.round(p.z * 10));
                }
            }
        };

        const handlePointerDown = (e: PointerEvent) => {
            const cam = cameraRef.current;
            cam.isDragging = true;
            cam.hasTarget = false;
            cam.dragLastX = e.clientX;
            cam.dragLastY = e.clientY;
            canvas.style.cursor = 'grabbing';
            canvas.setPointerCapture?.(e.pointerId);
        };

        const handlePointerMove = (e: PointerEvent) => {
            const cam = cameraRef.current;
            if (!cam.isDragging) return;
            const dx = e.clientX - cam.dragLastX;
            const dy = e.clientY - cam.dragLastY;
            cam.dragLastX = e.clientX;
            cam.dragLastY = e.clientY;
            cam.viewLon -= dx * 0.45;
            cam.viewLat = Math.max(-65, Math.min(65, cam.viewLat + dy * 0.35));
            updateAxisReadout();
        };

        const stopDrag = () => {
            cameraRef.current.isDragging = false;
            canvas.style.cursor = 'grab';
        };

        canvas.addEventListener('pointerdown', handlePointerDown);
        canvas.addEventListener('pointermove', handlePointerMove);
        canvas.addEventListener('pointerup', stopDrag);
        canvas.addEventListener('pointercancel', stopDrag);

        const tick = () => {
            const cam = cameraRef.current;
            if (cam.hasTarget && !cam.isDragging) {
                if (reducedMotion) {
                    cam.viewLon = cam.targetLon;
                    cam.viewLat = cam.targetLat;
                    cam.hasTarget = false;
                } else {
                    const dLon = ((cam.targetLon - cam.viewLon + 540) % 360) - 180;
                    const dLat = cam.targetLat - cam.viewLat;
                    cam.viewLon += dLon * 0.1;
                    cam.viewLat += dLat * 0.1;
                    if (Math.abs(dLon) < 0.25 && Math.abs(dLat) < 0.25) {
                        cam.viewLon = cam.targetLon;
                        cam.viewLat = cam.targetLat;
                        cam.hasTarget = false;
                    }
                }
                updateAxisReadout();
            } else if (!reducedMotion && !cam.isDragging && !cam.isHovering) {
                cam.viewLon += 0.14;
                updateAxisReadout();
            }
            renderGlobe();
            rafId = requestAnimationFrame(tick);
        };

        updateAxisReadout();
        rafId = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(rafId);
            canvas.removeEventListener('pointerdown', handlePointerDown);
            canvas.removeEventListener('pointermove', handlePointerMove);
            canvas.removeEventListener('pointerup', stopDrag);
            canvas.removeEventListener('pointercancel', stopDrag);
        };
    }, [destinations]);

    return (
        <section id="globe-section" className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full border-t border-[#262626]">
            <div className="bento-card p-6 sm:p-8 lg:p-10 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-5 space-y-4">
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
                            Global <span className="aurora-gradient-text">Coverage</span>
                        </h2>
                        <p className="text-sm text-[#A1A1AA] leading-relaxed">
                            Drag the 3D sphere or click any country card below to fly the axis directly to that research hub.
                        </p>

                        <div className="flex flex-wrap items-center gap-4 pt-1 text-[10px] font-mono uppercase tracking-wider text-[#A1A1AA]">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-0.5 bg-[#38BDF8] inline-block" />
                                Equator 0°
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-0.5 bg-[#A855F7] inline-block" />
                                Prime Meridian 0°
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-[#FF5A00] inline-block" />
                                Active Hub
                            </span>
                        </div>
                    </div>

                    <div className="lg:col-span-7 flex flex-col items-center">
                        <div id="globe-outer">
                            {/* Axis Cardinal Badges */}
                            <span className="globe-axis-badge top-1 left-1/2 -translate-x-1/2 text-[#C084FC]">
                                N · 90°
                            </span>
                            <span className="globe-axis-badge bottom-1 left-1/2 -translate-x-1/2 text-[#C084FC]">
                                S · 90°
                            </span>
                            <span className="globe-axis-badge left-1.5 top-1/2 -translate-y-1/2 text-[#38BDF8]">
                                W
                            </span>
                            <span className="globe-axis-badge right-1.5 top-1/2 -translate-y-1/2 text-[#38BDF8]">
                                E
                            </span>

                            <div id="globe-wrap">
                                <canvas
                                    ref={canvasRef}
                                    id="real-globe-canvas"
                                    className="w-full h-full block cursor-grab"
                                    aria-label="Interactive 3D Global Fellowship Globe"
                                />
                                <div
                                    id="globe-pins-layer"
                                    className="absolute inset-0 pointer-events-none overflow-hidden rounded-full"
                                >
                                    {destinations.map((dest) => (
                                        <button
                                            key={dest.name}
                                            ref={(el) => {
                                                pinRefs.current[dest.name] = el;
                                            }}
                                            type="button"
                                            aria-label={`${dest.name} (${dest.count} programs)`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSelectCountry(dest);
                                            }}
                                            onMouseEnter={(e) => {
                                                cameraRef.current.isHovering = true;
                                                setTooltipState({
                                                    dest,
                                                    x: Math.min(window.innerWidth - 230, e.clientX + 14),
                                                    y: Math.max(16, e.clientY - 24)
                                                });
                                            }}
                                            onMouseMove={(e) => {
                                                setTooltipState({
                                                    dest,
                                                    x: Math.min(window.innerWidth - 230, e.clientX + 14),
                                                    y: Math.max(16, e.clientY - 24)
                                                });
                                            }}
                                            onMouseLeave={() => {
                                                cameraRef.current.isHovering = false;
                                                setTooltipState(null);
                                            }}
                                            className="globe-pin-btn"
                                        >
                                            <span className="text-[11px] leading-none">{dest.flag}</span>
                                            <span className="text-[#FAFAFA]">{shortCountryLabel(dest.name)}</span>
                                            <span className="text-[#FF8542] tabular-nums">{dest.count}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[10px] font-mono uppercase tracking-[0.14em] text-[#71717A]">
                            <span className="text-[#A1A1AA] tabular-nums">
                                Y-AXIS <span ref={axisLonRef} className="text-[#C084FC]">138.3° E</span>
                                {' · '}
                                X-AXIS <span ref={axisLatRef} className="text-[#38BDF8]">26.0° N</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Horizontal Scrollable Country Cards */}
                <div className="scroll-track-mask flex overflow-x-auto snap-x snap-proximity gap-3 pb-3 px-2">
                    {destinations.map((d) => {
                        const isActive = activeCountry === d.name;
                        return (
                            <button
                                key={d.name}
                                ref={(el) => {
                                    cardRefs.current[d.name] = el;
                                }}
                                type="button"
                                onClick={() => handleSelectCountry(d)}
                                className={`snap-start shrink-0 w-[210px] text-left rounded-xl p-3.5 transition-all relative overflow-hidden ${
                                    isActive ? 'track-card-active' : 'track-card-inactive'
                                }`}
                            >
                                {isActive && (
                                    <span
                                        aria-hidden="true"
                                        className="dest-accent-bar absolute top-0 left-0 right-0 h-[2px] bg-[#FF5A00]"
                                    />
                                )}
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-base">{d.flag}</span>
                                    <span className={`font-mono text-xs font-bold tabular-nums ${
                                        isActive ? 'text-[#FF5A00]' : 'text-[#A1A1AA]'
                                    }`}>
                                        {d.count}
                                    </span>
                                </div>
                                <div className="font-display text-sm font-bold text-white truncate">
                                    {d.name}
                                </div>
                                <div className={`font-mono text-[10px] mt-0.5 truncate tabular-nums ${
                                    isActive ? 'text-[#FF8542]' : 'text-[#71717A]'
                                }`}>
                                    {d.nextDeadline}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div
                id="globe-tooltip"
                className={tooltipState ? 'visible' : ''}
                style={tooltipState ? { left: `${tooltipState.x}px`, top: `${tooltipState.y}px` } : undefined}
            >
                <div className="tt-flag">{tooltipState?.dest.flag}</div>
                <div className="tt-country">{tooltipState?.dest.name}</div>
                <div className="tt-program">{tooltipState?.dest.program}</div>
                <div className="tt-meta">
                    {tooltipState && (
                        <>
                            <span className="tt-badge">{tooltipState.dest.count} Programs</span>
                            <span className="tt-badge">{tooltipState.dest.nextDeadline}</span>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
