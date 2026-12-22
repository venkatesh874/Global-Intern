import { Quote } from 'lucide-react';

const SAMPLE_STORIES = [
    { name: 'Sample Profile A', program: 'MITACS Globalink', univ: 'Canadian Partner Univ.', role: 'ML Research', country: '🇨🇦 Canada', quote: 'Shortlisted 7 projects in July, drafted a focused research statement, and aligned every choice with prior coursework.' },
    { name: 'Sample Profile B', program: 'DAAD WISE', univ: 'German Technical Univ.', role: 'Robotics', country: '🇩🇪 Germany', quote: 'Emailed faculty two months early with a concise CV and secured an invitation letter before the November window.' },
    { name: 'Sample Profile C', program: 'NUS UROP', univ: 'NUS Singapore', role: 'Data Science', country: '🇸🇬 Singapore', quote: 'Filtered Asian programs by year and branch, then checked faculty lab pages directly for rolling intake timelines.' },
    { name: 'Sample Profile D', program: 'CERN Summer', univ: 'CERN Geneva', role: 'Computing', country: '🇨🇭 Switzerland', quote: 'Used the application checklist to coordinate two academic reference letters weeks ahead of the January deadline.' },
    { name: 'Sample Profile E', program: 'Caltech SURF', univ: 'Caltech', role: 'Astrophysics', country: '🇺🇸 USA', quote: 'Reached out to a mentor early to co-author the research proposal and tracked each milestone in the shortlist.' },
    { name: 'Sample Profile F', program: 'OIST Research', univ: 'OIST Japan', role: 'Bioengineering', country: '🇯🇵 Japan', quote: 'Compared durations, funding, and English requirements side by side before tailoring a 400-word statement of purpose.' }
];

export default function StoriesCarousel() {
    return (
        <section id="stories" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full border-t border-[#262626]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF5A00] font-bold mb-2">
                        Example Preparation Paths
                    </div>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                        Sample <span className="aurora-gradient-text">Timelines</span><span className="text-[#FF5A00]">.</span>
                    </h2>
                </div>
            </div>

            <div className="flex overflow-x-auto snap-x snap-proximity gap-4 pb-4">
                {SAMPLE_STORIES.map((story, i) => (
                    <article
                        key={story.name}
                        className="snap-start shrink-0 w-[300px] sm:w-[340px] bento-card p-6 flex flex-col justify-between gap-4"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 border border-[#262626] bg-[#0D0D0D] flex items-center justify-center font-mono font-bold text-xs text-[#FF5A00]">
                                        {String.fromCharCode(65 + i)}
                                    </div>
                                    <div>
                                        <h3 className="font-display font-bold text-sm text-white">{story.name}</h3>
                                        <p className="font-mono text-[10px] text-[#A1A1AA]">{story.program}</p>
                                    </div>
                                </div>
                                <span className="text-xs text-[#A1A1AA] whitespace-nowrap">{story.country}</span>
                            </div>

                            <div className="relative pl-5">
                                <Quote size={13} className="text-[#3F3F46] absolute left-0 top-0.5" />
                                <p className="text-xs text-[#D4D4D8] leading-relaxed italic">
                                    "{story.quote}"
                                </p>
                            </div>
                        </div>

                        <div className="pt-3 border-t border-[#262626] flex items-center justify-between text-[10px] font-mono">
                            <span className="text-[#71717A]">{story.univ} · {story.role}</span>
                            <span className="uppercase text-[#FCD34D]">Demo</span>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}
