const PROGRAM_IMAGE_MAP: Record<string, string> = {
    'erasmus-mundus': '/images/web_erasmus.jpg',
    'kth-scholarship': '/images/web_kth.webp',
    'cmu-riss': '/images/web_cmu.jpg',
    'jsps-summer': '/images/web_jsps.jpg',
    'cern-summer': '/images/web_cern.jpg',
    'epfl-e3': '/images/web_epfl.jpg',
    'tu-delft-van-effen': '/images/web_tudelft.jpg',
    'stanford-surf': '/images/web_stanford.jpg',
    'utokyo-amgen': '/images/web_tokyo_amgen.jpg',
    'charpak-lab': '/images/web_sorbonne.jpg',
    'ist-austria-isternship': '/images/web_maia.jpg',
    'caltech-surf': '/images/web_caltech.jpg',
    'gsoc': '/images/web_mpg_cs.png',
    'oist-research': '/images/web_oist.jpg',
    'mext-scholarship': '/images/web_mext.webp',
    'rhodes-scholarship': '/images/web_cambridge.jpg',
    'mitacs-globalink': '/images/web_perimeter.jpg',
    'daad-postgrad': '/images/web_daad.jpg',
    'gates-cambridge': '/images/web_gates_cambridge.png',
    'commonwealth-uk': '/images/web_commonwealth.jpg',
    'daad-wise': '/images/web_fau_daad.png',
    'epfl-summer-ic': '/images/web_epfl.jpg',
    'eth-zurich-ssr': '/images/web_eth.jpg',
    'astar-sipga': '/images/web_nus.jpg',
    'iaeste': '/images/web_iaeste.png',
    'iitb-jica': '/images/web_iitb.jpg',
    'max-planck-cs': '/images/web_maxplanck.jpg',
    'ntu-ureca': '/images/web_ntu.jpg',
    'nus-urop': '/images/web_nus.jpg',
    'perimeter-usg': '/images/web_perimeter.jpg'
};

export function getProgramCoverImage(programId: string): string {
    return PROGRAM_IMAGE_MAP[programId] || '/images/passport_panorama.jpg';
}
