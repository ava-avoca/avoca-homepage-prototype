// automotive · real AI call (bleeped). Standalone: paste into Framer as AutomotiveCall and upload AutomotiveCall.mp3 in the Audio control.
// Avoca call player (v7): the Alex call animation as a Framer code component.
// Play / pause, a "next" button that jumps to the next checkpoint, and a play square on the timeline to scrub.
// The Slab glyphs switch to their Slab Press version while pressed.
// Standalone: its data is inlined below.
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
type CallData = { name: string; tag: string; cols: string[]; lead: number; end: number; total: number; fps: number;
  nodes: number[]; ev: [number, number, string, string][]; spk: [number, number, string][];
  caps: { s: number; e: number; tok: [string, number, number][] }[]; lvl: number[] }

const CALLS: Record<string, CallData> = {"1":{"name":"AutomotiveCall","tag":"Squeaky Brakes Call","cols":["Issue","Notes","Fee","Appointment"],"lead":0.6,"end":82.374,"total":86.57,"fps":30,"nodes":[9.6,40.2,49.25,55.5,69.5],"ev":[[9.6,0,"val","Brake squeak"],[14.9,3,"soft","Tomorrow AM"],[28.9,0,"val","Brakes + diag scan"],[35.6,0,"val","Brakes + dash lights"],[40.2,0,"done","Brakes + dash lights"],[42.9,1,"proc","Getting vehicle"],[47.1,1,"val","2017 Ford Edge"],[48.2,2,"proc","Checking fees"],[49.25,1,"done","2017 Ford Edge"],[50.8,2,"val","Code read free"],[53.4,2,"val","$150 diagnostic"],[55.5,2,"done","$150 diag, credited"],[64.45,3,"val","Tue 9:30–10 AM"],[65.9,3,"proc","Placing order"],[69.5,3,"done","Drop-off · Tue 9:30–10"]],"spk":[[0.6,3.32,"AI"],[3.82,4.76,"C"],[5.11,8.92,"C"],[9.32,11.04,"C"],[11.54,17.74,"AI"],[18.24,25.78,"C"],[26.23,31.89,"AI"],[32.39,33.28,"C"],[33.4,36.68,"C"],[37.18,42.4,"AI"],[42.75,45.23,"AI"],[45.73,48.61,"C"],[49.11,49.47,"AI"],[49.82,58.12,"AI"],[58.57,62.07,"AI"],[62.57,63.67,"C"],[63.92,65.8,"C"],[66.3,73.26,"AI"],[73.71,77.66,"AI"],[78.06,80.85,"AI"],[81.35,82.37,"C"]],"caps":[{"s":0.6,"e":1.64,"tok":[["Thank",0.6,0],["you",0.8,0],["for",0.88,0],["calling",1.0,0],["[B].",1.24,1]]},{"s":1.64,"e":3.82,"tok":[["This",1.64,0],["is",1.72,0],["Tucker.",1.94,0],["How",2.36,0],["can",2.44,0],["I",2.58,0],["help",2.7,0],["you",2.82,0],["today?",2.98,0]]},{"s":3.82,"e":5.22,"tok":[["Hi,",3.82,0],["Tucker.",4.16,0]]},{"s":5.22,"e":6.92,"tok":[["I",5.22,0],["am",5.62,0],["trying",5.8,0],["to",6.04,0],["see",6.2,0],["if",6.4,0],["I",6.6,0],["can",6.74,0]]},{"s":6.92,"e":9.4,"tok":[["bring",6.92,0],["my",7.12,0],["car",7.36,0],["in",7.62,0],["for",7.9,0],["the",8.1,0],["morning.",8.34,0]]},{"s":9.4,"e":11.24,"tok":[["My",9.4,0],["brakes",9.52,0],["are",9.82,0],["squeaking.",10.04,0]]},{"s":11.54,"e":12.92,"tok":[["Alright,",11.54,0],["you're",11.88,0],["hearing",12.02,0],["a",12.26,0],["squeak",12.54,0]]},{"s":12.92,"e":14.81,"tok":[["from",12.92,0],["your",13.14,0],["brakes",13.3,0],["and",13.62,0],["want",13.84,0],["to",13.96,0],["bring",14.04,0],["your",14.18,0],["car",14.32,0],["in",14.62,0]]},{"s":14.81,"e":16.38,"tok":[["tomorrow",14.81,0],["morning",15.09,0],["for",15.39,0],["a",15.65,0],["brake",15.75,0],["job.",16.03,0]]},{"s":16.38,"e":18.34,"tok":[["I",16.38,0],["can",16.48,0],["get",16.62,0],["that",16.78,0],["set",16.98,0],["up",17.14,0],["for",17.38,0],["you.",17.56,0]]},{"s":18.34,"e":20.56,"tok":[["In",18.34,0],["addition",18.44,0],["to",18.8,0],["my",19.26,0],["brakes",19.58,0],["squeaking,",19.96,0]]},{"s":20.56,"e":23.16,"tok":[["y'all",20.56,0],["have",21.42,0],["like",21.62,0],["the",21.78,0],["computer",21.94,0],["thingy",22.48,0]]},{"s":23.16,"e":24.54,"tok":[["that",23.16,0],["you",23.52,0],["can",23.62,0],["hook",23.76,0],["the",23.86,0],["car",24.0,0],["up",24.2,0],["to",24.36,0]]},{"s":24.54,"e":26.3,"tok":[["for",24.54,0],["like",24.76,0],["diagnosis",24.96,0],["and",25.32,0],["stuff?",25.56,0]]},{"s":26.3,"e":27.26,"tok":[["Yes,",26.3,0],["we",26.54,0],["sure",26.74,0],["do.",26.94,0]]},{"s":27.26,"e":29.42,"tok":[["We",27.26,0],["can",27.52,0],["hook",27.68,0],["your",27.82,0],["car",28.02,0],["up",28.24,0],["to",28.48,0],["our",28.64,0],["diagnostic",28.84,0]]},{"s":29.42,"e":32.52,"tok":[["computer",29.42,0],["and",29.94,0],["check",30.14,0],["for",30.34,0],["any",30.56,0],["codes",30.76,0],["or",31.16,0],["issues.",31.36,0]]},{"s":32.52,"e":34.9,"tok":[["Because",32.52,0],["I",32.84,0],["have",33.06,0],["the",33.4,0],["airbag",33.66,0],["light",34.08,0],["on,",34.64,0]]},{"s":34.9,"e":37.3,"tok":[["and",34.9,0],["then",35.18,0],["my",35.3,0],["check",35.5,0],["engine",35.66,0],["light",35.94,0],["on",36.2,0],["too.",36.4,0]]},{"s":37.3,"e":39.34,"tok":[["Got",37.3,0],["it.",37.5,0],["You've",37.78,0],["got",37.98,0],["both",38.14,0],["the",38.4,0],["airbag",38.66,0],["light",39.0,0]]},{"s":39.34,"e":40.94,"tok":[["and",39.34,0],["the",39.68,0],["check",39.88,0],["engine",40.1,0],["light",40.38,0],["on",40.6,0]]},{"s":40.94,"e":42.82,"tok":[["along",40.94,0],["with",41.38,0],["the",41.64,0],["brake",41.84,0],["squeak.",42.0,0]]},{"s":42.82,"e":45.76,"tok":[["What's",42.82,0],["the",43.06,0],["year,",43.24,0],["make,",43.7,0],["and",44.08,0],["model",44.32,0],["of",44.54,0],["your",44.72,0],["car?",44.88,0]]},{"s":45.76,"e":49.08,"tok":[["I",45.76,0],["have",45.88,0],["a",46.12,0],["2017",46.32,0],["Ford",47.08,0],["Edge",47.56,0],["Titanium.",47.88,0]]},{"s":49.22,"e":49.9,"tok":[["Got",49.22,0],["it.",49.32,0]]},{"s":49.9,"e":51.12,"tok":[["Reading",49.9,0],["the",50.06,0],["codes",50.32,0],["is",50.56,0],["free,",50.76,0]]},{"s":51.12,"e":52.9,"tok":[["and",51.12,0],["if",51.32,0],["it",51.46,0],["needs",51.56,0],["a",51.78,0],["deeper",51.96,0],["diagnostic,",52.18,0]]},{"s":52.9,"e":56.14,"tok":[["that's",52.9,0],["$150,",53.38,0],["but",54.06,0],["that",54.76,0],["fee",55.02,0],["is",55.28,0],["credited",55.48,0],["toward",55.8,0]]},{"s":56.14,"e":58.62,"tok":[["the",56.14,0],["repair",56.34,0],["if",56.72,0],["you",56.98,0],["have",57.08,0],["the",57.22,0],["work",57.38,0],["done",57.54,0],["here.",57.76,0]]},{"s":58.62,"e":59.9,"tok":[["What",58.62,0],["time",58.74,0],["in",58.98,0],["the",59.1,0],["morning",59.22,0],["would",59.44,0],["you",59.62,0],["like",59.74,0]]},{"s":59.9,"e":62.64,"tok":[["to",59.9,0],["come",60.08,0],["by",60.24,0],["after",60.54,0],["we",60.86,0],["open",61.06,0],["at",61.3,0],["7:30?",61.52,0]]},{"s":62.64,"e":66.3,"tok":[["Let's",62.64,0],["say",63.12,0],["between",63.98,0],["9:30",64.44,0],["and",65.16,0],["10.",65.46,0]]},{"s":66.3,"e":68.32,"tok":[["Alright,",66.3,0],["I'll",66.72,0],["get",66.94,0],["you",67.06,0],["down",67.18,0],["for",67.4,0],["tomorrow",67.62,0],["morning",67.98,0]]},{"s":68.32,"e":70.9,"tok":[["between",68.32,0],["9:30",68.66,0],["and",69.26,0],["10",69.5,0],["for",69.76,0],["a",69.98,0],["brake",70.18,0],["inspection",70.32,0]]},{"s":70.9,"e":73.74,"tok":[["and",70.9,0],["a",71.14,0],["diagnostic",71.36,0],["scan",71.72,0],["on",72.28,0],["your",72.46,0],["Ford",72.6,0],["Edge.",72.9,0]]},{"s":73.74,"e":75.44,"tok":[["The",73.74,0],["team",73.88,0],["will",74.04,0],["confirm",74.24,0],["the",74.6,0],["exact",74.8,0],["time",75.12,0]]},{"s":75.44,"e":76.76,"tok":[["when",75.44,0],["you",75.62,0],["arrive,",75.76,0],["and",76.12,0],["they'll",76.34,0],["check",76.56,0]]},{"s":76.76,"e":78.12,"tok":[["everything",76.76,0],["you",77.18,0],["mentioned.",77.4,0]]},{"s":78.12,"e":79.36,"tok":[["We'll",78.12,0],["see",78.28,0],["you",78.42,0],["tomorrow",78.52,0],["morning.",78.84,0]]},{"s":79.36,"e":81.4,"tok":[["Have",79.36,0],["a",79.46,0],["good",79.6,0],["evening",79.76,0],["and",80.02,0],["drive",80.3,0],["safe.",80.52,0]]},{"s":81.4,"e":83.26,"tok":[["You",81.4,0],["too.",81.57,0],["Bye-bye.",82.06,0]]}],"lvl":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.001,0.014,0.082,0.23,0.394,0.495,0.522,0.505,0.487,0.493,0.534,0.586,0.641,0.708,0.791,0.871,0.923,0.948,0.952,0.94,0.908,0.861,0.807,0.754,0.704,0.659,0.617,0.579,0.546,0.514,0.491,0.48,0.479,0.476,0.461,0.438,0.42,0.409,0.4,0.385,0.383,0.427,0.538,0.676,0.776,0.808,0.789,0.756,0.739,0.743,0.749,0.744,0.737,0.747,0.777,0.802,0.806,0.791,0.781,0.787,0.805,0.821,0.835,0.854,0.882,0.908,0.915,0.894,0.847,0.791,0.743,0.709,0.683,0.662,0.645,0.639,0.655,0.685,0.712,0.718,0.695,0.643,0.567,0.482,0.4,0.33,0.27,0.22,0.178,0.144,0.116,0.093,0.074,0.059,0.047,0.038,0.03,0.029,0.043,0.084,0.153,0.222,0.256,0.249,0.217,0.187,0.181,0.21,0.265,0.316,0.334,0.314,0.293,0.303,0.358,0.436,0.506,0.549,0.568,0.573,0.571,0.563,0.548,0.519,0.473,0.411,0.344,0.282,0.23,0.187,0.151,0.122,0.098,0.078,0.063,0.05,0.046,0.059,0.101,0.174,0.267,0.362,0.444,0.495,0.499,0.47,0.44,0.446,0.492,0.553,0.595,0.607,0.599,0.584,0.569,0.552,0.522,0.473,0.417,0.379,0.378,0.404,0.434,0.447,0.442,0.425,0.396,0.351,0.301,0.265,0.259,0.284,0.324,0.358,0.372,0.372,0.373,0.384,0.394,0.387,0.364,0.347,0.346,0.353,0.347,0.327,0.31,0.32,0.358,0.406,0.444,0.465,0.479,0.49,0.498,0.498,0.494,0.49,0.491,0.5,0.513,0.518,0.502,0.461,0.4,0.338,0.292,0.274,0.286,0.317,0.351,0.37,0.369,0.35,0.324,0.305,0.299,0.305,0.316,0.318,0.302,0.275,0.261,0.271,0.295,0.312,0.316,0.317,0.324,0.336,0.346,0.351,0.353,0.357,0.363,0.37,0.376,0.379,0.38,0.378,0.371,0.361,0.351,0.343,0.336,0.334,0.338,0.349,0.365,0.372,0.359,0.324,0.276,0.227,0.184,0.148,0.12,0.096,0.077,0.061,0.049,0.039,0.036,0.05,0.1,0.199,0.325,0.423,0.461,0.458,0.455,0.493,0.565,0.631,0.651,0.62,0.551,0.481,0.44,0.446,0.484,0.527,0.54,0.515,0.456,0.385,0.316,0.263,0.233,0.233,0.268,0.328,0.396,0.452,0.477,0.461,0.418,0.374,0.357,0.374,0.419,0.473,0.521,0.554,0.571,0.58,0.588,0.597,0.603,0.605,0.602,0.592,0.57,0.531,0.475,0.407,0.339,0.278,0.226,0.184,0.148,0.119,0.096,0.077,0.061,0.049,0.039,0.031,0.025,0.028,0.058,0.157,0.343,0.561,0.729,0.827,0.871,0.881,0.872,0.857,0.843,0.825,0.801,0.78,0.784,0.815,0.86,0.898,0.923,0.935,0.94,0.944,0.953,0.963,0.97,0.966,0.948,0.912,0.868,0.831,0.801,0.765,0.715,0.671,0.653,0.669,0.702,0.724,0.722,0.692,0.648,0.599,0.571,0.581,0.627,0.676,0.701,0.709,0.724,0.75,0.766,0.761,0.745,0.754,0.796,0.854,0.9,0.928,0.94,0.937,0.918,0.878,0.824,0.766,0.717,0.681,0.663,0.671,0.711,0.768,0.818,0.84,0.838,0.823,0.818,0.821,0.821,0.806,0.786,0.775,0.776,0.771,0.746,0.7,0.669,0.681,0.749,0.834,0.902,0.94,0.957,0.964,0.963,0.954,0.931,0.885,0.818,0.736,0.655,0.601,0.6,0.663,0.755,0.838,0.89,0.914,0.916,0.905,0.896,0.898,0.904,0.906,0.899,0.882,0.855,0.811,0.747,0.661,0.581,0.54,0.562,0.625,0.691,0.72,0.7,0.638,0.572,0.541,0.57,0.64,0.716,0.766,0.774,0.74,0.67,0.588,0.518,0.483,0.489,0.535,0.607,0.685,0.746,0.782,0.803,0.825,0.857,0.883,0.886,0.858,0.806,0.753,0.718,0.706,0.695,0.678,0.667,0.694,0.749,0.798,0.805,0.767,0.697,0.637,0.625,0.67,0.74,0.805,0.856,0.892,0.902,0.88,0.818,0.731,0.657,0.627,0.639,0.671,0.697,0.711,0.717,0.723,0.726,0.712,0.671,0.599,0.512,0.427,0.353,0.289,0.236,0.192,0.155,0.125,0.1,0.08,0.064,0.051,0.041,0.033,0.031,0.046,0.094,0.181,0.285,0.375,0.437,0.47,0.485,0.494,0.505,0.504,0.478,0.43,0.384,0.358,0.358,0.378,0.402,0.412,0.394,0.357,0.33,0.337,0.371,0.415,0.454,0.486,0.519,0.555,0.586,0.595,0.572,0.522,0.475,0.457,0.476,0.513,0.543,0.547,0.523,0.48,0.437,0.416,0.425,0.458,0.491,0.505,0.488,0.443,0.381,0.317,0.259,0.211,0.171,0.146,0.147,0.183,0.244,0.303,0.328,0.315,0.286,0.266,0.268,0.295,0.334,0.371,0.396,0.4,0.378,0.332,0.278,0.226,0.185,0.163,0.171,0.218,0.294,0.38,0.452,0.501,0.526,0.528,0.513,0.483,0.439,0.385,0.327,0.277,0.255,0.277,0.35,0.449,0.533,0.573,0.58,0.58,0.58,0.577,0.564,0.554,0.548,0.534,0.497,0.444,0.4,0.383,0.383,0.374,0.343,0.3,0.27,0.275,0.318,0.375,0.408,0.406,0.392,0.393,0.408,0.422,0.434,0.458,0.496,0.538,0.575,0.602,0.615,0.602,0.56,0.492,0.421,0.366,0.343,0.346,0.357,0.358,0.346,0.334,0.335,0.351,0.372,0.389,0.399,0.399,0.387,0.358,0.313,0.261,0.212,0.172,0.139,0.117,0.113,0.133,0.171,0.213,0.243,0.264,0.273,0.275,0.28,0.308,0.358,0.408,0.433,0.423,0.391,0.364,0.36,0.369,0.369,0.363,0.376,0.428,0.501,0.568,0.61,0.618,0.593,0.538,0.47,0.412,0.381,0.374,0.38,0.389,0.392,0.381,0.355,0.32,0.293,0.283,0.295,0.328,0.365,0.384,0.376,0.357,0.354,0.375,0.409,0.436,0.444,0.438,0.426,0.414,0.402,0.382,0.352,0.318,0.293,0.28,0.281,0.29,0.303,0.312,0.303,0.285,0.275,0.297,0.347,0.404,0.441,0.442,0.41,0.355,0.295,0.241,0.195,0.158,0.127,0.102,0.082,0.066,0.052,0.042,0.033,0.032,0.05,0.114,0.252,0.448,0.636,0.76,0.809,0.797,0.748,0.686,0.631,0.587,0.558,0.545,0.544,0.55,0.563,0.592,0.645,0.713,0.773,0.802,0.798,0.775,0.759,0.762,0.781,0.803,0.82,0.828,0.828,0.82,0.798,0.765,0.725,0.691,0.667,0.645,0.616,0.588,0.58,0.594,0.622,0.657,0.708,0.762,0.793,0.784,0.752,0.721,0.706,0.694,0.667,0.63,0.623,0.671,0.763,0.852,0.914,0.948,0.965,0.974,0.98,0.979,0.967,0.933,0.878,0.819,0.777,0.762,0.774,0.809,0.854,0.893,0.912,0.912,0.902,0.902,0.918,0.943,0.963,0.973,0.973,0.963,0.94,0.911,0.892,0.893,0.908,0.922,0.922,0.899,0.847,0.779,0.719,0.676,0.638,0.591,0.548,0.519,0.499,0.474,0.439,0.407,0.391,0.4,0.433,0.479,0.526,0.573,0.625,0.675,0.712,0.728,0.721,0.697,0.669,0.656,0.669,0.71,0.76,0.789,0.777,0.72,0.64,0.573,0.554,0.582,0.63,0.669,0.685,0.681,0.664,0.633,0.591,0.542,0.514,0.526,0.595,0.688,0.769,0.815,0.834,0.836,0.828,0.805,0.762,0.7,0.643,0.609,0.605,0.624,0.661,0.707,0.746,0.767,0.764,0.744,0.714,0.681,0.648,0.617,0.588,0.559,0.529,0.496,0.464,0.43,0.394,0.35,0.3,0.25,0.204,0.165,0.133,0.107,0.086,0.069,0.055,0.044,0.035,0.028,0.022,0.017,0.014,0.011,0.009,0.009,0.013,0.028,0.05,0.076,0.109,0.167,0.251,0.335,0.381,0.385,0.373,0.379,0.419,0.482,0.539,0.568,0.573,0.577,0.596,0.625,0.642,0.629,0.581,0.51,0.431,0.357,0.296,0.263,0.267,0.31,0.365,0.405,0.418,0.426,0.456,0.516,0.581,0.621,0.627,0.619,0.624,0.657,0.708,0.76,0.797,0.811,0.795,0.746,0.666,0.573,0.481,0.399,0.329,0.269,0.219,0.178,0.147,0.138,0.165,0.245,0.369,0.496,0.584,0.628,0.643,0.647,0.648,0.651,0.656,0.667,0.679,0.685,0.676,0.645,0.596,0.546,0.509,0.489,0.48,0.477,0.48,0.487,0.491,0.489,0.483,0.478,0.468,0.443,0.402,0.366,0.353,0.357,0.356,0.339,0.325,0.33,0.348,0.364,0.366,0.358,0.351,0.355,0.362,0.363,0.354,0.345,0.344,0.346,0.341,0.323,0.301,0.283,0.273,0.266,0.261,0.255,0.245,0.227,0.203,0.19,0.199,0.223,0.243,0.244,0.226,0.196,0.164,0.133,0.107,0.086,0.069,0.055,0.044,0.035,0.028,0.022,0.017,0.014,0.011,0.018,0.055,0.176,0.374,0.574,0.712,0.801,0.863,0.905,0.931,0.944,0.947,0.942,0.929,0.906,0.866,0.808,0.745,0.689,0.641,0.589,0.529,0.491,0.509,0.593,0.707,0.806,0.866,0.887,0.872,0.825,0.772,0.751,0.774,0.815,0.846,0.851,0.824,0.763,0.684,0.612,0.572,0.563,0.574,0.604,0.659,0.731,0.794,0.831,0.849,0.868,0.896,0.926,0.946,0.948,0.934,0.906,0.882,0.876,0.894,0.921,0.943,0.955,0.958,0.954,0.945,0.924,0.888,0.834,0.78,0.743,0.735,0.749,0.767,0.773,0.762,0.743,0.722,0.697,0.664,0.636,0.628,0.654,0.707,0.757,0.774,0.75,0.706,0.673,0.663,0.662,0.648,0.619,0.588,0.567,0.557,0.548,0.55,0.581,0.651,0.735,0.803,0.838,0.848,0.847,0.849,0.857,0.867,0.873,0.875,0.867,0.846,0.801,0.73,0.639,0.544,0.468,0.441,0.481,0.573,0.679,0.768,0.839,0.896,0.935,0.958,0.966,0.962,0.947,0.922,0.896,0.874,0.85,0.809,0.747,0.682,0.63,0.585,0.543,0.526,0.555,0.612,0.664,0.686,0.674,0.636,0.59,0.55,0.515,0.472,0.416,0.361,0.319,0.294,0.277,0.257,0.229,0.194,0.159,0.128,0.103,0.082,0.066,0.053,0.042,0.033,0.027,0.023,0.032,0.077,0.194,0.365,0.505,0.557,0.531,0.466,0.404,0.373,0.385,0.42,0.448,0.451,0.44,0.441,0.47,0.532,0.618,0.715,0.807,0.879,0.926,0.953,0.965,0.965,0.952,0.917,0.854,0.767,0.686,0.647,0.667,0.725,0.786,0.826,0.843,0.834,0.801,0.75,0.706,0.682,0.673,0.658,0.631,0.616,0.639,0.71,0.797,0.866,0.906,0.924,0.928,0.927,0.923,0.916,0.9,0.867,0.815,0.76,0.715,0.676,0.629,0.568,0.526,0.534,0.603,0.694,0.768,0.805,0.812,0.8,0.774,0.735,0.677,0.602,0.516,0.432,0.357,0.293,0.239,0.194,0.157,0.127,0.102,0.082,0.065,0.052,0.042,0.043,0.069,0.146,0.267,0.388,0.466,0.508,0.538,0.566,0.583,0.58,0.563,0.548,0.547,0.548,0.53,0.482,0.417,0.362,0.339,0.349,0.379,0.408,0.422,0.417,0.391,0.353,0.321,0.316,0.345,0.388,0.426,0.454,0.483,0.514,0.531,0.518,0.478,0.44,0.429,0.456,0.506,0.557,0.597,0.621,0.625,0.601,0.547,0.483,0.441,0.444,0.484,0.533,0.564,0.569,0.552,0.523,0.496,0.488,0.505,0.538,0.566,0.569,0.54,0.483,0.413,0.347,0.305,0.294,0.307,0.323,0.317,0.289,0.26,0.247,0.251,0.259,0.261,0.257,0.256,0.266,0.292,0.328,0.365,0.394,0.412,0.414,0.394,0.349,0.293,0.239,0.194,0.157,0.127,0.102,0.082,0.065,0.052,0.042,0.033,0.026,0.03,0.061,0.159,0.332,0.528,0.682,0.779,0.829,0.845,0.839,0.813,0.764,0.689,0.597,0.504,0.42,0.346,0.284,0.232,0.188,0.152,0.122,0.112,0.136,0.218,0.346,0.476,0.567,0.617,0.647,0.664,0.674,0.681,0.681,0.665,0.631,0.611,0.633,0.706,0.793,0.863,0.903,0.911,0.887,0.831,0.764,0.709,0.675,0.654,0.634,0.603,0.552,0.502,0.489,0.544,0.643,0.744,0.812,0.846,0.857,0.855,0.846,0.833,0.818,0.803,0.791,0.782,0.776,0.762,0.734,0.696,0.672,0.66,0.644,0.61,0.575,0.558,0.56,0.559,0.541,0.509,0.482,0.465,0.446,0.419,0.399,0.413,0.454,0.488,0.493,0.488,0.51,0.561,0.607,0.628,0.642,0.688,0.756,0.823,0.865,0.886,0.882,0.853,0.801,0.751,0.726,0.733,0.753,0.77,0.771,0.751,0.706,0.647,0.596,0.582,0.601,0.617,0.6,0.547,0.506,0.517,0.592,0.683,0.743,0.754,0.731,0.698,0.678,0.688,0.73,0.783,0.819,0.831,0.832,0.834,0.838,0.836,0.827,0.81,0.778,0.722,0.651,0.598,0.59,0.611,0.62,0.588,0.526,0.466,0.43,0.43,0.477,0.577,0.701,0.812,0.887,0.929,0.949,0.952,0.943,0.924,0.891,0.843,0.78,0.706,0.628,0.548,0.484,0.456,0.474,0.501,0.519,0.536,0.594,0.687,0.777,0.822,0.814,0.757,0.668,0.578,0.514,0.492,0.501,0.526,0.555,0.582,0.599,0.601,0.583,0.546,0.487,0.442,0.446,0.526,0.638,0.729,0.77,0.774,0.756,0.73,0.704,0.678,0.643,0.592,0.532,0.489,0.483,0.527,0.604,0.682,0.721,0.717,0.679,0.638,0.605,0.589,0.59,0.6,0.595,0.555,0.493,0.453,0.47,0.545,0.645,0.736,0.803,0.849,0.877,0.892,0.897,0.895,0.879,0.841,0.771,0.69,0.624,0.596,0.605,0.645,0.709,0.765,0.785,0.766,0.734,0.712,0.705,0.71,0.731,0.762,0.782,0.767,0.71,0.632,0.57,0.555,0.584,0.626,0.649,0.633,0.582,0.512,0.452,0.424,0.432,0.466,0.508,0.536,0.537,0.51,0.462,0.403,0.34,0.28,0.228,0.185,0.15,0.121,0.097,0.078,0.062,0.049,0.039,0.041,0.069,0.162,0.325,0.486,0.57,0.591,0.61,0.674,0.766,0.843,0.884,0.895,0.886,0.869,0.849,0.828,0.808,0.787,0.775,0.782,0.817,0.864,0.903,0.923,0.926,0.916,0.898,0.875,0.853,0.828,0.796,0.756,0.719,0.697,0.7,0.728,0.772,0.81,0.819,0.79,0.728,0.659,0.6,0.546,0.497,0.48,0.518,0.596,0.664,0.684,0.677,0.68,0.73,0.808,0.881,0.928,0.954,0.967,0.972,0.971,0.968,0.964,0.96,0.95,0.923,0.871,0.804,0.746,0.711,0.689,0.672,0.659,0.656,0.672,0.712,0.765,0.809,0.82,0.798,0.756,0.72,0.695,0.678,0.654,0.614,0.553,0.483,0.43,0.425,0.479,0.56,0.623,0.638,0.614,0.569,0.511,0.447,0.405,0.413,0.479,0.568,0.64,0.673,0.665,0.624,0.553,0.471,0.39,0.321,0.263,0.214,0.173,0.14,0.113,0.09,0.072,0.058,0.046,0.037,0.03,0.029,0.041,0.074,0.131,0.203,0.268,0.308,0.314,0.287,0.243,0.199,0.161,0.13,0.108,0.103,0.125,0.177,0.25,0.323,0.383,0.425,0.455,0.472,0.48,0.481,0.476,0.471,0.466,0.461,0.457,0.45,0.438,0.414,0.374,0.321,0.266,0.217,0.176,0.142,0.114,0.092,0.078,0.074,0.089,0.137,0.216,0.294,0.332,0.319,0.276,0.236,0.221,0.244,0.3,0.374,0.448,0.507,0.545,0.557,0.551,0.539,0.533,0.538,0.552,0.567,0.573,0.569,0.556,0.532,0.491,0.437,0.391,0.37,0.372,0.381,0.388,0.391,0.394,0.398,0.402,0.402,0.398,0.39,0.373,0.344,0.3,0.254,0.216,0.193,0.182,0.182,0.198,0.232,0.268,0.283,0.273,0.245,0.21,0.174,0.141,0.114,0.091,0.073,0.058,0.047,0.037,0.03,0.023,0.019,0.015,0.012,0.018,0.053,0.169,0.364,0.57,0.72,0.816,0.878,0.916,0.938,0.944,0.935,0.909,0.867,0.831,0.82,0.835,0.849,0.846,0.826,0.806,0.787,0.762,0.718,0.668,0.624,0.594,0.584,0.605,0.659,0.727,0.786,0.821,0.825,0.794,0.735,0.674,0.641,0.623,0.596,0.541,0.479,0.427,0.404,0.422,0.493,0.607,0.727,0.818,0.873,0.895,0.892,0.874,0.858,0.859,0.874,0.887,0.889,0.882,0.865,0.841,0.804,0.757,0.706,0.657,0.606,0.547,0.49,0.45,0.437,0.441,0.445,0.434,0.426,0.448,0.52,0.622,0.718,0.779,0.802,0.789,0.742,0.682,0.644,0.65,0.686,0.723,0.739,0.734,0.713,0.688,0.663,0.637,0.601,0.546,0.476,0.418,0.401,0.447,0.536,0.633,0.702,0.733,0.73,0.697,0.64,0.565,0.498,0.468,0.498,0.57,0.645,0.68,0.672,0.646,0.649,0.695,0.76,0.808,0.817,0.79,0.738,0.687,0.642,0.604,0.57,0.54,0.511,0.494,0.515,0.586,0.676,0.738,0.751,0.728,0.696,0.668,0.65,0.635,0.618,0.597,0.573,0.555,0.549,0.553,0.56,0.57,0.569,0.56,0.558,0.598,0.679,0.773,0.844,0.882,0.888,0.863,0.815,0.773,0.764,0.791,0.829,0.85,0.843,0.803,0.742,0.678,0.629,0.584,0.538,0.491,0.449,0.408,0.371,0.36,0.394,0.46,0.534,0.589,0.622,0.64,0.656,0.673,0.678,0.665,0.634,0.603,0.572,0.531,0.47,0.409,0.378,0.402,0.474,0.566,0.645,0.696,0.723,0.737,0.748,0.761,0.77,0.773,0.765,0.74,0.694,0.631,0.568,0.508,0.451,0.387,0.323,0.264,0.215,0.174,0.14,0.113,0.091,0.073,0.058,0.046,0.037,0.033,0.041,0.073,0.127,0.179,0.215,0.261,0.342,0.454,0.557,0.623,0.664,0.704,0.753,0.788,0.789,0.761,0.734,0.728,0.725,0.7,0.653,0.617,0.634,0.702,0.784,0.84,0.859,0.852,0.83,0.807,0.791,0.781,0.767,0.737,0.684,0.61,0.551,0.542,0.6,0.698,0.79,0.839,0.837,0.786,0.705,0.639,0.627,0.677,0.751,0.812,0.843,0.848,0.834,0.811,0.788,0.761,0.73,0.695,0.665,0.648,0.652,0.672,0.696,0.717,0.742,0.783,0.837,0.888,0.922,0.939,0.945,0.945,0.94,0.925,0.899,0.867,0.832,0.795,0.756,0.734,0.74,0.767,0.784,0.774,0.737,0.699,0.683,0.703,0.743,0.77,0.763,0.725,0.689,0.685,0.716,0.75,0.764,0.755,0.736,0.706,0.667,0.621,0.591,0.574,0.558,0.532,0.499,0.469,0.441,0.42,0.416,0.444,0.496,0.541,0.555,0.538,0.509,0.477,0.438,0.385,0.325,0.267,0.217,0.176,0.142,0.114,0.092,0.074,0.059,0.047,0.045,0.067,0.139,0.267,0.402,0.477,0.479,0.449,0.426,0.434,0.464,0.505,0.545,0.591,0.639,0.687,0.724,0.753,0.788,0.836,0.886,0.922,0.943,0.952,0.949,0.937,0.923,0.917,0.922,0.93,0.933,0.928,0.913,0.888,0.85,0.796,0.73,0.678,0.672,0.721,0.786,0.832,0.847,0.842,0.82,0.79,0.77,0.779,0.807,0.831,0.836,0.829,0.816,0.799,0.771,0.728,0.683,0.657,0.655,0.66,0.657,0.645,0.634,0.623,0.598,0.555,0.517,0.521,0.586,0.689,0.79,0.858,0.889,0.888,0.861,0.815,0.761,0.715,0.692,0.694,0.706,0.708,0.692,0.655,0.597,0.521,0.44,0.364,0.299,0.244,0.198,0.16,0.129,0.104,0.083,0.067,0.053,0.042,0.034,0.033,0.045,0.084,0.149,0.224,0.284,0.31,0.301,0.276,0.269,0.301,0.363,0.425,0.466,0.482,0.477,0.451,0.407,0.35,0.29,0.245,0.225,0.236,0.271,0.317,0.364,0.404,0.433,0.441,0.427,0.39,0.337,0.28,0.228,0.185,0.149,0.12,0.097,0.077,0.062,0.049,0.039,0.031,0.025,0.02,0.016,0.012,0.01,0.008,0.006,0.005,0.004,0.003,0.002,0.002,0.002,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]}}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 960
 * @framerIntrinsicHeight 540
 */
export default function AutomotiveCall(props: Props) {
    const { call = "1", audio, layout = "auto", autoPlay = false, voiceLabel = "Avoca Voice: Tucker", previewTime = 45, style } = props
    const D = CALLS[call] || CALLS["1"]
    const isCanvas = RenderTarget.current() === RenderTarget.canvas

    // fit the fixed-size stage into whatever box Framer gives us
    const rootRef = useRef<HTMLDivElement>(null)
    const [box, setBox] = useState({ w: 960, h: 540 })
    useLayoutEffect(() => {
        const el = rootRef.current
        if (!el) return
        const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    const mobile = layout === "mobile" || (layout === "auto" && box.w / Math.max(1, box.h) < 1)
    const L = mobile ? MOBILE : DESKTOP
    const scale = Math.min(box.w / L.W, box.h / L.H) || 0.5

    useEffect(() => {
        if (document.getElementById("avoca-instrument-sans")) return
        const l = document.createElement("link")
        l.id = "avoca-instrument-sans"
        l.rel = "stylesheet"
        l.href = "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&display=swap"
        document.head.appendChild(l)
    }, [])

    // ---- clock: the audio element when there is one, a virtual clock otherwise (and for the end card) ----
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const ck = useRef({ playing: false, virtual: true, base: 0, start: 0 })
    const [t, setT] = useState(isCanvas ? previewTime : 0)
    const [playing, setPlaying] = useState(false)

    const now = useCallback(() => {
        const c = ck.current, a = audioRef.current
        if (!c.virtual && a) return a.currentTime
        return c.base + (c.playing ? (performance.now() - c.start) / 1000 : 0)
    }, [])

    const seek = useCallback((x: number) => {
        x = Math.max(0, Math.min(D.total, x))
        const c = ck.current, a = audioRef.current
        const audioEnd = a ? (isFinite(a.duration) ? a.duration : D.end) : 0
        if (a && x < audioEnd - 0.05) {
            c.virtual = false
            a.currentTime = x
            if (c.playing && a.paused)
                a.play().catch(() => {
                    // blocked (autoplay without a click): stay paused here
                    c.playing = false
                    c.base = x
                    setPlaying(false)
                })
        } else {
            if (a && !a.paused) a.pause()
            c.virtual = true
            c.base = x
            c.start = performance.now()
        }
        setT(x)
    }, [D])

    const pause = useCallback(() => {
        const c = ck.current
        if (!c.playing) return
        const x = now()
        c.playing = false
        c.base = x
        audioRef.current?.pause()
        setPlaying(false)
        setT(x)
    }, [now])

    const play = useCallback(() => {
        const c = ck.current
        if (c.playing) return
        let x = now()
        if (x >= D.total - 0.05) x = 0
        c.playing = true
        setPlaying(true)
        seek(x)
    }, [D, now, seek])

    // new audio file or call: fresh element, back to the start
    useEffect(() => {
        if (isCanvas) return
        const c = ck.current
        c.playing = false
        c.virtual = true
        c.base = 0
        setPlaying(false)
        setT(0)
        if (!audio) {
            audioRef.current = null
            if (autoPlay) play()
            return
        }
        const a = new Audio(audio)
        a.preload = "auto"
        audioRef.current = a
        a.addEventListener("loadedmetadata", () => {
            if (!c.playing) c.virtual = false
        })
        a.addEventListener("ended", () => {
            // keep the clock running past the audio so the end card fades in
            c.virtual = true
            c.base = a.duration
            c.start = performance.now()
        })
        if (autoPlay) {
            c.virtual = false
            play()
        }
        return () => {
            a.pause()
            a.src = ""
            if (audioRef.current === a) audioRef.current = null
        }
    }, [audio, call, isCanvas]) // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (!playing) return
        let raf = 0
        const tick = () => {
            const x = now()
            if (x >= D.total) {
                ck.current.playing = false
                ck.current.base = D.total
                setPlaying(false)
                setT(D.total)
                return
            }
            setT(x)
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [playing, now, D])

    useEffect(() => {
        if (isCanvas) setT(previewTime)
    }, [isCanvas, previewTime])

    // ---- checkpoints and scrubbing ----
    const checkpoints = useMemo(() => [D.lead, ...D.nodes, D.end], [D])
    const nextCheckpoint = () => {
        const x = now()
        const n = checkpoints.find((c) => c > x + 0.15)
        seek(n ?? D.total)
    }
    const trackRef = useRef<HTMLDivElement>(null)
    const [hover, setHover] = useState(false)
    const [drag, setDrag] = useState(false)
    const fracToTime = (clientX: number) => {
        const r = trackRef.current!.getBoundingClientRect()
        return D.lead + Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * (D.end - D.lead)
    }

    // ---- frame state at time t ----
    const f = useMemo(() => frame(D, t), [D, t])
    const pct = Math.max(0, Math.min(1, (t - D.lead) / (D.end - D.lead))) * 100
    const handle = hover || drag

    return (
        <div ref={rootRef} style={{ ...style, position: "relative", width: "100%", height: "100%", overflow: "hidden", background: SAND, userSelect: "none" }}>
            <div
                style={{
                    position: "absolute", left: "50%", top: "50%", width: L.W, height: L.H, transformOrigin: "center",
                    transform: `translate(-50%, -50%) scale(${scale})`, fontFamily: FONT, fontWeight: 500, color: NAVY,
                }}
            >
                {/* call-type tag */}
                <div style={{ position: "absolute", left: L.tag.x, top: L.tag.y, background: "#F6F5F2", boxShadow: `${L.tag.sh}px ${L.tag.sh}px 0 ${NAVY}`, display: "flex", alignItems: "center", gap: L.tag.gap, padding: L.tag.pad, fontSize: L.tag.fs, letterSpacing: 0.2, whiteSpace: "nowrap" }}>
                    <div style={{ ...BTN, width: L.tag.bw, height: L.tag.bh }}><Icon n="s:wrench" h={L.tag.ic} /></div>
                    <span>{D.tag}</span>
                </div>

                {/* waveform */}
                <div style={{ position: "absolute", left: 0, right: 0, top: L.wave.y, height: L.wave.h, display: "flex", alignItems: "center", justifyContent: "center", gap: L.wave.gap }}>
                    {PAT.map((p, i) => (
                        <div key={i} style={{ width: L.wave.bw, background: f.color, height: Math.max(14, p * L.wave.max * (0.14 + 0.86 * level(D, t - LAG[i]))) }} />
                    ))}
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: L.who, textAlign: "center", fontSize: 28, letterSpacing: 0.3, color: f.whoColor, opacity: f.whoOpacity }}>
                    {f.who === "C" ? "Caller" : f.who ? voiceLabel : ""}
                </div>

                {/* caption row: play / pause, caption, next checkpoint */}
                <div style={{ position: "absolute", left: L.side, right: L.side, top: L.cap.y, height: L.cap.h, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <SlabButton label={playing ? "Pause" : "Play"} icon={playing ? "pause" : "play"} onClick={() => (playing ? pause() : play())} w={L.cap.bw} h={L.cap.bh} ic={L.cap.ic} />
                    <div style={{ flex: 1, textAlign: "center", fontSize: L.cap.fs, letterSpacing: -0.2, padding: L.cap.pad, whiteSpace: mobile ? "normal" : "nowrap", lineHeight: mobile ? 1.3 : undefined, textWrap: "balance", opacity: f.capOpacity } as CSSProperties}>
                        {f.cap?.tok.map(([w, s, red], i) => (
                            <span key={i} style={{ opacity: s <= t + 0.03 ? 1 : 0.28 }}>
                                {red ? <span style={{ display: "inline-block", height: "0.78em", background: NAVY, verticalAlign: "-0.08em", width: L.red }} /> : null}
                                {(red ? w.replace("[B]", "") : w) + " "}
                            </span>
                        ))}
                    </div>
                    <SlabButton label="Next checkpoint" icon="forward" onClick={nextCheckpoint} w={L.cap.bw} h={L.cap.bh} ic={L.cap.ic} />
                </div>

                {/* timeline: checkpoints, plus the play square on hover to scrub */}
                <div
                    onPointerEnter={() => setHover(true)}
                    onPointerLeave={() => setHover(false)}
                    onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId)
                        setDrag(true)
                        seek(fracToTime(e.clientX))
                    }}
                    onPointerMove={(e) => drag && seek(fracToTime(e.clientX))}
                    onPointerUp={(e) => {
                        e.currentTarget.releasePointerCapture(e.pointerId)
                        setDrag(false)
                    }}
                    style={{ position: "absolute", left: L.side - 24, right: L.side - 24, top: L.prog - 22, height: 60, cursor: drag ? "grabbing" : "pointer", touchAction: "none" }}
                >
                    <div ref={trackRef} style={{ position: "absolute", left: 24, right: 24, top: 22, height: 16 }}>
                        <div style={{ position: "absolute", left: 0, right: 0, top: 6, height: 4, background: TRACK }} />
                        <div style={{ position: "absolute", left: 0, top: 6, height: 4, background: NAVY, width: pct + "%" }} />
                        {checkpoints.map((c, i) => (
                            <div key={i} style={{ position: "absolute", top: 0, width: 16, height: 16, marginLeft: -8, left: (100 * (c - D.lead)) / (D.end - D.lead) + "%", background: t >= c - 0.01 ? NAVY : TRACK }} />
                        ))}
                        <div
                            style={{
                                ...BTN, position: "absolute", top: 8 - L.knob.h / 2, left: pct + "%", marginLeft: -L.knob.w / 2, width: L.knob.w, height: L.knob.h,
                                opacity: handle ? 1 : 0, transform: `scale(${handle ? (drag ? 1.08 : 1) : 0.6})`, transition: "opacity .15s ease, transform .15s ease", pointerEvents: "none",
                            }}
                        >
                            <Icon n={drag ? "slp:play" : "sl:play"} h={L.knob.ic} />
                        </div>
                    </div>
                </div>

                {/* info panel */}
                <div style={{ position: "absolute", left: 0, right: 0, top: L.panel, bottom: 0, borderTop: `2px solid ${LINE}`, ...(mobile ? { display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" } : { display: "flex" }) }}>
                    {D.cols.map((c, ci) => {
                        const v = f.cols[ci]
                        return (
                            <div key={ci} style={{ position: "relative", overflow: "hidden", padding: L.col.pad, flex: mobile ? undefined : FLEX[ci], borderLeft: (mobile ? ci % 2 : ci) ? `2px solid ${LINE}` : "none", borderTop: mobile && ci >= 2 ? `2px solid ${LINE}` : "none" }}>
                                <div style={{ position: "absolute", inset: 0, background: BLUE, opacity: v.flash }} />
                                <div style={{ position: "relative", fontSize: 28, color: GRAY, display: "flex", alignItems: "center", gap: 12, height: 34 }}>
                                    <Icon n={"s:" + (CICON[c] || "circle")} h={26} />
                                    <span>{c}</span>
                                </div>
                                <div style={{ position: "relative", marginTop: 16, fontSize: L.col.fs, whiteSpace: "nowrap", height: 48, display: "flex", alignItems: "center", opacity: v.opacity, transform: `translateY(${v.y}px)`, color: v.color }}>
                                    {v.text}
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* end card */}
                {props.endCard !== false && (
                    <div style={{ position: "absolute", inset: 0, background: SAND, display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp((t - D.end - 1.2) / 0.5), pointerEvents: t > D.end + 1.2 ? "auto" : "none" }}>
                        <div style={{ width: L.logo }} dangerouslySetInnerHTML={{ __html: LOGO_SVG.replace("<svg ", '<svg style="width:100%;height:auto;display:block" ') }} />
                        <button aria-label="Replay" onClick={() => play()} style={{ ...RESET, position: "absolute", inset: 0, cursor: "pointer", background: "transparent" }} />
                    </div>
                )}
            </div>
        </div>
    )
}

type Props = {
    call?: string
    audio?: string
    layout?: "auto" | "desktop" | "mobile"
    autoPlay?: boolean
    endCard?: boolean
    voiceLabel?: string
    previewTime?: number
    style?: CSSProperties
}

addPropertyControls(AutomotiveCall, {
    audio: { type: ControlType.File, title: "Audio", allowedFileTypes: ["mp3", "m4a", "wav"] },
    layout: { type: ControlType.Enum, title: "Layout", options: ["auto", "desktop", "mobile"], optionTitles: ["Auto", "Desktop 16:9", "Mobile"], defaultValue: "auto" },
    autoPlay: { type: ControlType.Boolean, title: "Autoplay", defaultValue: false },
    endCard: { type: ControlType.Boolean, title: "End card", defaultValue: true },
    voiceLabel: { type: ControlType.String, title: "Voice label", defaultValue: "Avoca Voice: Tucker" },
    previewTime: { type: ControlType.Number, title: "Canvas frame", min: 0, max: 100, step: 0.5, unit: "s", defaultValue: 45 },
})

// ---------------------------------------------------------------------------------------------------------------
type Call = (typeof CALLS)[string]
const SAND = "#EFE8DC", NAVY = "#0D204F", BLUE = "#0072CE", CREAM = "#F5F2ED", GRAY = "#A29D94", LINE = "#CDC6B9", TRACK = "#A9ABB4"
const FONT = '"Instrument Sans", "Inter", system-ui, sans-serif'
const PAT = [0.32, 0.55, 0.8, 1, 0.78, 0.52, 0.3]
const LAG = [0.1, 0.066, 0.033, 0, 0.033, 0.066, 0.1]
const FLEX = [1.05, 0.9, 0.95, 1.25]
const CICON: Record<string, string> = { Customer: "user", Issue: "triangle-exclamation", "Service area": "location-dot", Notes: "clipboard", Fee: "tag", Appointment: "calendar" }
const BTN: CSSProperties = { background: NAVY, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }
const RESET: CSSProperties = { border: "none", padding: 0, margin: 0, cursor: "pointer", font: "inherit", outline: "none" }

// stage layouts in design pixels (same numbers as the v6 videos)
const DESKTOP = {
    W: 1920, H: 1080, side: 96,
    tag: { x: 64, y: 52, fs: 40, gap: 24, pad: "16px 46px 16px 16px", sh: 12, bw: 64, bh: 68, ic: 32 },
    wave: { y: 300, h: 280, gap: 16, bw: 14, max: 230 }, who: 604,
    cap: { y: 704, h: 80, bw: 72, bh: 77, ic: 36, fs: 46, pad: "0 24px" }, red: 150,
    prog: 818, knob: { w: 40, h: 42, ic: 18 }, panel: 872, col: { pad: "38px 0 0 56px", fs: 40 }, logo: 520,
}
const MOBILE = {
    W: 1080, H: 1280, side: 52,
    tag: { x: 52, y: 52, fs: 34, gap: 20, pad: "14px 36px 14px 14px", sh: 10, bw: 56, bh: 60, ic: 28 },
    wave: { y: 250, h: 310, gap: 18, bw: 16, max: 250 }, who: 590,
    cap: { y: 650, h: 170, bw: 64, bh: 68, ic: 32, fs: 48, pad: "0 30px" }, red: 120,
    prog: 872, knob: { w: 40, h: 42, ic: 18 }, panel: 936, col: { pad: "34px 0 0 52px", fs: 38 }, logo: 440,
}

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => x * x * (3 - 2 * x)
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k))

function level(D: Call, t: number) {
    const L = D.lvl, x = t * D.fps, i = Math.floor(x), f = x - i
    const g = (k: number) => L[Math.max(0, Math.min(L.length - 1, k))]
    return g(i) + (g(i + 1) - g(i)) * f
}

function frame(D: Call, t: number) {
    // speaker, with a 0.25 s eased crossfade on each change
    let si = -1
    D.spk.forEach((s, i) => { if (s[0] <= t + 0.05) si = i })
    const cur = si < 0 ? null : D.spk[si][2], prev = si > 0 ? D.spk[si - 1][2] : cur
    const k = si < 0 || prev === cur ? 1 : ease(clamp((t + 0.05 - D.spk[si][0]) / 0.25))
    const rgb = (c: string | null) => (c === "C" ? [0, 114, 206] : [13, 32, 79])
    const color = `rgb(${cur ? mix(rgb(prev), rgb(cur), k) : rgb(null)})`
    const lc = (c: string | null) => (c === "C" ? "rgba(0,114,206,.8)" : "rgba(13,32,79,.6)")
    const who = !cur ? null : k < 0.5 ? prev : cur
    const whoOpacity = !cur ? 0 : k < 0.5 ? 1 - 2 * k : 2 * k - 1

    const cap = D.caps.find((c) => c.s <= t && t < c.e)
    const capOpacity = cap ? clamp((t - cap.s) / 0.12 + 0.3) : 0

    const cols = D.cols.map((_, ci) => {
        let ev: [number, number, string, string] | null = null
        for (const v of D.ev) if (v[1] === ci && v[0] <= t) ev = v
        if (!ev) return { text: "—", color: "#C3BDB2", opacity: 1, y: 0, flash: 0 }
        const dt = t - ev[0], st = ev[2], op = ease(clamp(dt / 0.3))
        const text = st === "proc" ? ev[3] + ".".repeat(1 + Math.floor((dt * 3) % 3)) : ev[3]
        const color = st === "proc" ? "rgba(13,32,79,.5)" : st === "soft" ? "rgba(13,32,79,.55)" : NAVY
        return { text, color, opacity: op, y: +((1 - op) * 12).toFixed(1), flash: st === "proc" ? 0 : 0.1 * (1 - clamp(dt / 1.0)) }
    })
    return { color, who, whoColor: lc(who), whoOpacity, cap, capOpacity, cols }
}

// navy Slab button; its glyph switches to the Slab Press version while pressed (held at least 160 ms so a quick click shows it)
function SlabButton({ label, icon, onClick, w, h, ic }: { label: string; icon: string; onClick: () => void; w: number; h: number; ic: number }) {
    const [down, setDown] = useState(false)
    const since = useRef(0)
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    useEffect(() => () => clearTimeout(timer.current), [])
    const press = () => {
        clearTimeout(timer.current)
        since.current = performance.now()
        setDown(true)
    }
    const release = () => {
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setDown(false), Math.max(0, 160 - (performance.now() - since.current)))
    }
    return (
        <button
            aria-label={label}
            onClick={onClick}
            onPointerDown={press}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && press()}
            onKeyUp={release}
            onBlur={release}
            style={{ ...BTN, ...RESET, width: w, height: h }}
        >
            <Icon n={(down ? "slp:" : "sl:") + icon} h={ic} />
        </button>
    )
}

function Icon({ n, h }: { n: string; h: number }) {
    const i = ICONS[n]
    if (!i) return null
    const [, , w, hh] = i.vb.split(" ").map(Number)
    return (
        <svg viewBox={i.vb} style={{ height: h, width: (h * w) / hh, display: "block", flex: "none" }}>
            <path fill="currentColor" d={i.d} />
        </svg>
    )
}

// FA7 Slab Regular (play / pause / forward), Slab Press Regular (their pressed state) and Sharp Regular (everything else), v7.3.1 SVGs
const ICONS: Record<string, { vb: string; d: string }> = {"sl:play":{"vb":"0 0 504 540","d":"M72 90c0-25.6 13.6-49.2 35.7-62.2s49.4-13.1 71.6-.6l288 162C490 202 504 226 504 252l0 36c0 26-14 50-36.7 62.8l-288 162c-22.3 12.5-49.6 12.3-71.6-.6S72 475.6 72 450L72 90zm53.8 355.1c11 6.5 24.7 6.6 35.8 .3l288-162C461 277 468 265 468 252s-7-25-18.4-31.4l-288-162c-11.1-6.3-24.8-6.2-35.8 .3S108 77.2 108 90l0 324c0 12.8 6.8 24.6 17.8 31.1z"},"slp:play":{"vb":"0 0 504 540","d":"M107.7 63.8c22.1-12.9 49.4-13.1 71.6-.6l288 162C490 238 504 262 504 288s-14 50-36.7 62.8l-288 162c-22.3 12.5-49.6 12.3-71.6-.6S72 475.6 72 450l0-324c0-25.6 13.6-49.2 35.7-62.2zm54 30.8c-11.1-6.3-24.8-6.2-35.8 .3S108 113.2 108 126l0 324c0 12.8 6.8 24.6 17.8 31.1s24.7 6.6 35.8 .3l288-162C461 313 468 301 468 288s-7-25-18.4-31.4l-288-162z"},"sl:pause":{"vb":"0 0 432 540","d":"M72 36C32.2 36 0 68.2 0 108L0 432c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-324c0-39.8-32.2-72-72-72L72 36zM36 396l0-288c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36zM306 36c-39.8 0-72 32.2-72 72l0 324c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-324c0-39.8-32.2-72-72-72l-54 0zm90 72l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36z"},"slp:pause":{"vb":"0 0 432 540","d":"M72 72C32.2 72 0 104.2 0 144L0 432c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-288c0-39.8-32.2-72-72-72L72 72zM36 144c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288zM306 72c-39.8 0-72 32.2-72 72l0 288c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-288c0-39.8-32.2-72-72-72l-54 0zm-36 72c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288z"},"sl:forward":{"vb":"0 0 576 540","d":"M288 189L151.2 86.4c-21.8-16.4-51-19-75.4-6.8S36 116.7 36 144l0 252c0 27.3 15.4 52.2 39.8 64.4s53.6 9.6 75.4-6.8L288 351 288 396c0 27.3 15.4 52.2 39.8 64.4s53.6 9.6 75.4-6.8l144-108C565.3 332 576 310.7 576 288l0-36c0-22.7-10.7-44-28.8-57.6l-144-108c-21.8-16.4-51-19-75.4-6.8S288 116.7 288 144l0 45zM129.6 115.2l144 108C282.7 230 288 240.7 288 252s-5.3 22-14.4 28.8l-144 108c-10.9 8.2-25.5 9.5-37.7 3.4S72 373.6 72 360l0-216c0-13.6 7.7-26.1 19.9-32.2s26.8-4.8 37.7 3.4zM324 144c0-13.6 7.7-26.1 19.9-32.2s26.8-4.8 37.7 3.4l144 108C534.7 230 540 240.7 540 252s-5.3 22-14.4 28.8l-144 108c-10.9 8.2-25.5 9.5-37.7 3.4S324 373.6 324 360l0-216z"},"slp:forward":{"vb":"0 0 576 540","d":"M151.2 453.6c-21.8 16.4-51 19-75.4 6.8S36 423.3 36 396l0-216c0-27.3 15.4-52.2 39.8-64.4s53.6-9.6 75.4 6.8L288 225 288 180c0-27.3 15.4-52.2 39.8-64.4s53.6-9.6 75.4 6.8l144 108C565.3 244 576 265.3 576 288s-10.7 44-28.8 57.6l-144 108c-21.8 16.4-51 19-75.4 6.8S288 423.3 288 396l0-45-136.8 102.6zM324 396c0 13.6 7.7 26.1 19.9 32.2s26.8 4.8 37.7-3.4l144-108C534.7 310 540 299.3 540 288s-5.3-22-14.4-28.8l-144-108c-10.9-8.2-25.5-9.5-37.7-3.4S324 166.4 324 180l0 216zM288 288c0-11.3-5.3-22-14.4-28.8l-144-108c-10.9-8.2-25.5-9.5-37.7-3.4S72 166.4 72 180l0 216c0 13.6 7.7 26.1 19.9 32.2s26.8 4.8 37.7-3.4l144-108C282.7 310 288 299.3 288 288z"},"s:calendar":{"vb":"0 0 448 512","d":"M144 0l0 64 160 0 0-64 48 0 0 64 96 0 0 416-448 0 0-416 96 0 0-64 48 0zm0 112l-96 0 0 64 352 0 0-64-256 0zM48 224l0 208 352 0 0-208-352 0z"},"s:circle":{"vb":"0 0 512 512","d":"M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"},"s:clipboard":{"vb":"0 0 384 512","d":"M80 144l0-64-32 0 0 384 288 0 0-384-32 0 0 64-224 0zM80 32l0-32 224 0 0 32 80 0 0 480-384 0 0-480 80 0zM256 48l-128 0 0 48 128 0 0-48z"},"s:location-dot":{"vb":"0 0 384 512","d":"M48 188.6c0 28.1 9.1 61 25.6 96.5 16.3 35.1 38.4 70.1 61.3 101.5 20.3 28 40.8 52.5 57.2 71.1 16.4-18.6 36.8-43.1 57.2-71.1 22.9-31.4 45-66.4 61.3-101.5 16.4-35.5 25.6-68.4 25.6-96.5 0-76.8-63.7-140.6-144-140.6S48 111.7 48 188.6zm336 0c0 111.2-104.3 242.8-159.1 304.4-10.2 11.5-18.7 20.5-24.5 26.5-5.3 5.5-8.4 8.5-8.4 8.5s-3-3-8.4-8.5C177.8 513.5 169.3 504.4 159.1 493 104.3 431.4 0 299.8 0 188.6 0 84.4 86 0 192 0S384 84.4 384 188.6zM224 192a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm-112 0a80 80 0 1 1 160 0 80 80 0 1 1 -160 0z"},"s:tag":{"vb":"0 0 576 512","d":"M72.4 16l-24 0 0 257.9 7 7 224 224 17 17 17-17 224-224 17-17-17-17-224-224-7-7-233.9 0zm24 238.1l0-190.1 190.1 0 200 200-190.1 190.1-200-200zm80-78.1a32 32 0 1 0 0-64 32 32 0 1 0 0 64z"},"s:triangle-exclamation":{"vb":"0 0 576 512","d":"M315.4 33.9L533.7 432 560 480 16 480 42.3 432 260.6 33.9 288-16 315.4 33.9zM97.1 432L478.9 432 288 83.8 97.1 432zM316 396l-56 0 0-56 56 0 0 56zm-8.8-84l-38.4 0-12.8-120 64 0-12.8 120z"},"s:user":{"vb":"0 0 448 512","d":"M144 128a80 80 0 1 1 160 0 80 80 0 1 1 -160 0zM50.2 512l49.2-160 249.1 0 49.2 160 50.2 0-64-208-320 0-64 208 50.2 0zM224 256a128 128 0 1 0 0-256 128 128 0 1 0 0 256z"},"s:wrench":{"vb":"0 0 576 512","d":"M544 160.4c.1 2.5 .2 5 .2 7.6 0 92.8-75.2 168-168 168-16.6 0-32.7-2.4-47.9-6.9-283 283-175.2 175.2-216.1 216.1-.9-.9-33-33-96.2-96.2L-1 432c7.5-7.5 26.4-26.4 56.6-56.6L215.1 215.9c-4.5-15.2-6.9-31.3-6.9-47.9 0-92.8 75.2-168 168-168 .3 0 .5 0 .8 0 26.8 .1 52.2 6.5 74.7 17.9l1.2 .6c9.3 4.8 18 10.3 26.2 16.7-5.4 5.4-37 37-94.8 94.8l0 30.1 30.1 0c57.9-57.9 89.5-89.5 94.8-94.8 6.3 8.2 11.9 16.9 16.7 26.2l.6 1.2c10.4 20.6 16.6 43.6 17.7 67.9zM256.1 168c0 16 3.1 31.3 8.8 45.2l6 14.8-11.3 11.3-170.2 170.2-22.6 22.6 45.3 45.3 22.6-22.6 170.2-170.2 11.3-11.3 14.8 6c13.9 5.7 29.2 8.8 45.2 8.8 66.3 0 120-53.7 120-120 0-6.9-.6-13.7-1.7-20.3l-53.3 53.3-7 7-97.9 0 0-97.9 7-7 53.3-53.3c-6.6-1.1-13.4-1.7-20.3-1.7-66.3 0-120 53.7-120 120z"}}

const LOGO_SVG = "<svg viewBox=\"0 0 119 30\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path d=\"M15.6432 7.27325L15.4479 7.25825C11.3215 7.07296 7.21526 6.38192 3.24418 5.20512C4.70642 6.86265 8.86279 11.7752 11.1763 16.6376L11.2314 16.7528C12.9891 20.2081 14.3562 23.8587 15.2676 27.6445C16.1539 25.0855 18.167 19.7874 20.9012 15.7913L21.0114 15.6261C23.1697 12.2309 25.7286 9.09104 28.6531 6.30177C25.964 6.80253 20.4255 7.65885 15.6482 7.27325H15.6432Z\" fill=\"#0D204F\"/>\n<path d=\"M20.9811 17.9847C18.8479 21.5502 17.2554 25.7166 16.4492 28.0551L16.1488 28.9215C16.5594 29.8078 17.7262 30.1033 18.4974 29.4273C20.0698 28.0602 21.6371 26.6931 23.2096 25.321C23.6452 24.9404 23.8255 24.3495 23.6753 23.7936C23.0443 21.445 22.4133 19.0964 21.7824 16.7478L20.9861 17.9998L20.9761 17.9847H20.9811Z\" fill=\"#0D204F\"/>\n<path d=\"M1.33123 4.9248C0.499954 5.02495 -0.146023 5.81617 0.0292452 6.71254C0.429858 8.75567 0.830448 10.8038 1.22605 12.8469C1.33622 13.4128 1.7619 13.8685 2.31775 14.0137C4.67636 14.6447 7.03996 15.2757 9.39857 15.9066C7.04496 11.545 3.43445 7.30846 2.30773 6.02649L1.33123 4.91982V4.9248Z\" fill=\"#0D204F\"/>\n<path d=\"M17.591 6.11172C21.6823 6.18183 26.0189 5.5158 28.4176 5.07012L29.5894 4.85479C30.2604 4.05858 29.9449 2.81166 28.9334 2.46613C26.9654 1.79009 24.9924 1.11407 23.0243 0.438031C22.4785 0.252747 21.8726 0.392947 21.467 0.798568C19.7243 2.54624 17.9766 4.28892 16.234 6.0366L17.606 6.09669L17.596 6.11671L17.591 6.11172Z\" fill=\"#0D204F\"/>\n<path d=\"M41.1007 22.5822C41.7317 20.9046 43.3491 19.7028 45.2471 19.7028C47.145 19.7028 48.7624 20.9046 49.3934 22.5822H52.7185L47.3252 7.56924C47.18 7.17363 46.8044 6.90822 46.3838 6.90822H44.1353C43.7147 6.90822 43.3341 7.17363 43.1939 7.56924L37.8007 22.5822H41.1007ZM42.9836 17.0838L45.2471 10.5338L47.165 16.0773L47.7709 17.8399C46.9897 17.5244 46.1384 17.3492 45.2471 17.3492C44.3557 17.3492 43.5094 17.5244 42.7282 17.8399L42.9886 17.0888L42.9836 17.0838Z\" fill=\"#0D204F\"/>\n<path d=\"M72.9596 21.706C71.7327 21.0199 70.7612 20.0634 70.0452 18.8466C69.3291 17.6297 68.9685 16.2476 68.9685 14.7102C68.9685 13.1729 69.3291 11.8158 70.0452 10.594C70.7612 9.37709 71.7327 8.42062 72.9596 7.73457C74.1865 7.04852 75.5335 6.70299 76.9958 6.70299C78.458 6.70299 79.8251 7.04852 81.042 7.73457C82.2589 8.42062 83.2253 9.37709 83.9364 10.594C84.6475 11.8108 85.003 13.1829 85.003 14.7102C85.003 16.2376 84.6475 17.6297 83.9364 18.8466C83.2253 20.0634 82.2589 21.0199 81.032 21.706C79.8051 22.392 78.458 22.7375 76.9958 22.7375C75.5335 22.7375 74.1865 22.392 72.9596 21.706ZM79.4846 19.2923C80.2007 18.8666 80.7616 18.2557 81.1672 17.4645C81.5728 16.6732 81.7731 15.7519 81.7731 14.7053C81.7731 13.6587 81.5728 12.7422 81.1672 11.956C80.7616 11.1698 80.2007 10.5689 79.4846 10.1483C78.7685 9.72762 77.9372 9.52231 76.9958 9.52231C76.0543 9.52231 75.218 9.73263 74.4969 10.1483C73.7758 10.5639 73.205 11.1698 72.8044 11.956C72.3987 12.7422 72.1984 13.6587 72.1984 14.7053C72.1984 15.7519 72.3987 16.6732 72.8044 17.4645C73.21 18.2557 73.7708 18.8666 74.4969 19.2923C75.2231 19.7179 76.0543 19.9332 76.9958 19.9332C77.9372 19.9332 78.7685 19.7179 79.4846 19.2923Z\" fill=\"#0D204F\"/>\n<path d=\"M87.8425 10.5888C88.5385 9.37193 89.4849 8.42047 90.6918 7.73943C91.8936 7.05838 93.2457 6.71787 94.738 6.71787C96.4857 6.71787 98.018 7.16856 99.335 8.06494C100.652 8.96131 101.568 10.2032 102.094 11.7906H99.5854C98.9795 11.7906 98.3986 11.5302 98.033 11.0495C97.7376 10.6589 97.382 10.3484 96.9714 10.108C96.3204 9.73247 95.5693 9.54719 94.718 9.54719C93.8066 9.54719 92.9953 9.75752 92.2842 10.1882C91.5732 10.6138 91.0223 11.2147 90.6267 11.9959C90.2311 12.7771 90.0308 13.6835 90.0308 14.7301C90.0308 15.7767 90.2311 16.6731 90.6267 17.4543C91.0223 18.2355 91.5782 18.8464 92.2842 19.2721C92.9903 19.6977 93.8066 19.9131 94.718 19.9131C95.5693 19.9131 96.3204 19.7228 96.9714 19.3422C97.382 19.1018 97.7376 18.7863 98.033 18.3958C98.3986 17.915 98.9845 17.6496 99.5904 17.6496H102.099C101.573 19.252 100.662 20.4939 99.35 21.3853C98.043 22.2767 96.5057 22.7224 94.738 22.7224C93.2407 22.7224 91.8936 22.3818 90.6918 21.7008C89.4899 21.0198 88.5385 20.0733 87.8425 18.8615C87.1464 17.6496 86.8009 16.2725 86.8009 14.7351C86.8009 13.1978 87.1464 11.8157 87.8425 10.5988V10.5888Z\" fill=\"#0D204F\"/>\n<path d=\"M107.382 22.5822C108.013 20.9046 109.631 19.7028 111.529 19.7028C113.426 19.7028 115.044 20.9046 115.675 22.5822H119L113.607 7.56924C113.461 7.17363 113.086 6.90822 112.665 6.90822H110.417C109.996 6.90822 109.616 7.17363 109.475 7.56924L104.082 22.5822H107.382ZM109.265 17.0838L111.529 10.5338L113.446 16.0773L113.792 17.0838L114.052 17.8399C113.271 17.5244 112.42 17.3492 111.529 17.3492C110.637 17.3492 109.791 17.5244 109.01 17.8399L109.27 17.0888L109.265 17.0838Z\" fill=\"#0D204F\"/>\n<path d=\"M67.6663 6.92327L62.1679 21.9212C62.0227 22.3168 61.6471 22.5772 61.2264 22.5772H58.8128C58.3921 22.5772 58.0166 22.3168 57.8713 21.9212L52.3729 6.92327H55.022C55.4476 6.92327 55.8282 7.1937 55.9684 7.59932L60.0396 19.3723L64.0908 7.59932C64.2311 7.1937 64.6117 6.92327 65.0373 6.92327H67.6663Z\" fill=\"#0D204F\"/>\n</svg>"

