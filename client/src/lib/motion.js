// The one place for easings and durations. CSS mirrors these in styles/index.css.
export const ease = {
  out: [0.22, 1, 0.36, 1], // things arriving, feedback
  inOut: [0.76, 0, 0.18, 1], // the seam travelling
};

export const duration = {
  fast: 0.18,
  base: 0.45,
  page: 0.5, // each half of a page transition
  travel: 0.9, // the seam moving on after an answer
  seam: 1.4,
};
