export default function BackgroundEffects() {
    // Crisp #0D0D0D obsidian canvas with subtle structural hairlines and drifting Aurora mesh layers
    return (
        <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none bg-[#0D0D0D] overflow-hidden">
            <div className="aurora-mesh-top" />
            <div className="aurora-mesh-mid" />
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, #FFFFFF 1px, transparent 1px), linear-gradient(to bottom, #FFFFFF 1px, transparent 1px)',
                    backgroundSize: '80px 80px'
                }}
            />
        </div>
    );
}
