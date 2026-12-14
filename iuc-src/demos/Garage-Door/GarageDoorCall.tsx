// garage-door · real AI call (bleeped). Standalone: paste into Framer as GarageDoorCall and upload GarageDoorCall.mp3 in the Audio control.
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

const CALLS: Record<string, CallData> = {"1":{"name":"GarageDoorCall","tag":"Spring Replacement Call","cols":["Customer","Issue","Fee","Appointment"],"lead":0.6,"end":79.118,"total":83.32,"fps":30,"nodes":[13.5,20.6,39.7,53.0,61.8],"ev":[[13.5,1,"val","Tension spring"],[14.05,2,"proc","Checking prices"],[17.1,2,"val","Free estimate"],[20.6,2,"val","Springs from $100"],[23.6,2,"done","Springs from $100"],[33.5,0,"proc","Searching CRM"],[37.3,0,"done","New customer"],[37.85,0,"proc","Checking ZIP"],[39.7,0,"done","New · In service area"],[44.3,1,"done","Spring · sectional"],[45.8,3,"proc","Checking schedule"],[49.4,3,"soft","Today, Sat Oct 24"],[53.0,3,"val","Today · 10 AM–2 PM"],[61.8,3,"done","Booked · Today 10–2"]],"spk":[[0.6,4.3,"AI"],[4.65,7.55,"AI"],[7.85,8.96,"AI"],[9.46,14.01,"C"],[14.46,31.26,"AI"],[31.71,32.18,"C"],[32.63,37.79,"AI"],[38.29,40.24,"AI"],[40.64,43.76,"AI"],[44.21,44.78,"C"],[45.23,47.71,"AI"],[48.21,59.85,"AI"],[60.3,60.8,"C"],[61.25,64.09,"AI"],[64.44,70.18,"AI"],[70.63,71.74,"C"],[72.19,79.12,"AI"]],"caps":[{"s":0.6,"e":2.64,"tok":[["Thanks",0.6,0],["for",0.82,0],["calling",1.0,0],["about",1.24,0],["your",1.48,0],["garage",1.68,0],["door.",1.9,0]]},{"s":2.64,"e":4.72,"tok":[["This",2.64,0],["is",2.78,0],["Nicole,",2.96,0],["your",3.34,0],["virtual",3.44,0],["agent.",3.76,0]]},{"s":4.72,"e":5.92,"tok":[["I",4.72,0],["can",4.8,0],["get",4.96,0],["you",5.08,0],["scheduled",5.22,0],["quickly",5.5,0]]},{"s":5.92,"e":7.88,"tok":[["with",5.92,0],["no",6.14,0],["wait",6.36,0],["or",6.56,0],["hold",6.82,0],["time.",7.08,0]]},{"s":7.88,"e":9.52,"tok":[["How",7.88,0],["can",8.0,0],["I",8.14,0],["help",8.28,0],["you",8.42,0],["today?",8.58,0]]},{"s":9.52,"e":14.54,"tok":[["Um,",9.52,0],["a",9.92,0],["price",10.44,0],["on",10.9,0],["changing",11.28,0],["out",12.34,0],["a",12.6,0],["tension",13.01,0],["spring.",13.42,0]]},{"s":14.54,"e":16.08,"tok":[["There",14.54,0],["is",14.66,0],["no",14.82,0],["fee",14.98,0],["for",15.2,0],["us",15.38,0],["to",15.52,0],["come",15.66,0],["out",15.82,0]]},{"s":16.08,"e":17.56,"tok":[["and",16.08,0],["give",16.3,0],["you",16.44,0],["an",16.6,0],["exact",16.74,0],["estimate,",17.06,0]]},{"s":17.56,"e":19.69,"tok":[["but",17.56,0],["I",17.9,0],["can",18.04,0],["tell",18.34,0],["you",18.58,0],["that",18.88,0],["basic",19.12,0],["springs",19.44,0]]},{"s":19.69,"e":21.58,"tok":[["start",19.69,0],["at",19.93,0],["around",20.18,0],["$100",20.58,0],["each,",20.94,0]]},{"s":21.58,"e":24.5,"tok":[["including",21.58,0],["parts,",22.06,0],["labor,",22.86,0],["and",23.1,0],["warranty.",23.54,0]]},{"s":24.5,"e":26.04,"tok":[["The",24.5,0],["final",24.62,0],["price",24.84,0],["can",25.2,0],["vary",25.44,0],["depending",25.74,0]]},{"s":26.04,"e":28.24,"tok":[["on",26.04,0],["the",26.3,0],["size",26.4,0],["needed",26.7,0],["for",27.0,0],["your",27.32,0],["specific",27.46,0],["door.",27.92,0]]},{"s":28.24,"e":30.02,"tok":[["Would",28.24,0],["you",28.8,0],["like",28.92,0],["to",29.06,0],["schedule",29.22,0],["a",29.5,0],["technician",29.72,0]]},{"s":30.02,"e":31.71,"tok":[["to",30.02,0],["come",30.24,0],["out",30.4,0],["and",30.64,0],["take",30.82,0],["a",30.96,0],["look?",31.12,0]]},{"s":31.71,"e":32.63,"tok":[["Sure.",31.71,0]]},{"s":32.63,"e":34.14,"tok":[["Thanks,",32.63,0],["let",33.42,0],["me",33.52,0],["first",33.66,0],["check",33.92,0]]},{"s":34.14,"e":36.06,"tok":[["if",34.14,0],["we",34.32,0],["already",34.46,0],["have",34.8,0],["you",35.04,0],["in",35.18,0],["our",35.32,0],["system.",35.48,0]]},{"s":36.06,"e":38.29,"tok":[["Looks",36.06,0],["like",36.5,0],["you",36.7,0],["are",36.9,0],["a",37.02,0],["new",37.16,0],["customer.",37.28,0]]},{"s":38.29,"e":40.64,"tok":[["Great,",38.29,0],["we",38.72,0],["do",38.92,0],["service",39.1,0],["your",39.42,0],["area.",39.64,0]]},{"s":40.64,"e":42.46,"tok":[["Is",40.64,0],["your",40.88,0],["garage",41.0,0],["door",41.34,0],["a",41.58,0],["sectional",41.8,0],["door",42.24,0]]},{"s":42.46,"e":44.26,"tok":[["that",42.46,0],["bends",42.82,0],["as",43.04,0],["it",43.24,0],["opens?",43.38,0]]},{"s":44.26,"e":45.32,"tok":[["Yes.",44.26,0]]},{"s":45.32,"e":46.72,"tok":[["I'm",45.32,0],["going",45.52,0],["to",45.62,0],["check",45.8,0],["the",45.98,0],["availability",46.22,0]]},{"s":46.72,"e":48.21,"tok":[["for",46.72,0],["you",47.02,0],["right",47.16,0],["now.",47.36,0]]},{"s":48.21,"e":49.76,"tok":[["Our",48.21,0],["earliest",48.44,0],["opening",48.72,0],["is",49.12,0],["today,",49.34,0]]},{"s":49.76,"e":52.7,"tok":[["Saturday,",49.76,0],["October",50.44,0],["24th,",50.86,0],["with",51.72,0],["an",51.88,0],["arrival",52.04,0],["window",52.36,0]]},{"s":52.7,"e":54.98,"tok":[["from",52.7,0],["10",53.0,0],["in",53.26,0],["the",53.4,0],["morning",53.54,0],["to",53.8,0],["2",54.06,0],["in",54.28,0],["the",54.4,0],["afternoon.",54.54,0]]},{"s":54.98,"e":57.16,"tok":[["There",54.98,0],["is",55.82,0],["no",55.98,0],["fee",56.22,0],["for",56.4,0],["us",56.58,0],["to",56.68,0],["come",56.84,0],["out",57.0,0]]},{"s":57.16,"e":58.24,"tok":[["and",57.16,0],["give",57.3,0],["you",57.42,0],["an",57.54,0],["estimate.",57.74,0]]},{"s":58.24,"e":60.46,"tok":[["Would",58.24,0],["you",58.54,0],["like",58.64,0],["to",58.78,0],["book",58.96,0],["this",59.08,0],["time",59.3,0],["slot?",59.52,0]]},{"s":60.46,"e":61.28,"tok":[["Yes.",60.46,0]]},{"s":61.28,"e":62.32,"tok":[["You",61.28,0],["are",61.42,0],["all",61.56,0],["set!",61.76,0]]},{"s":62.32,"e":64.48,"tok":[["We",62.32,0],["have",62.42,0],["booked",62.58,0],["your",62.82,0],["appointment",63.0,0],["for",63.34,0],["today.",63.62,0]]},{"s":64.48,"e":66.22,"tok":[["The",64.48,0],["technician",64.6,0],["will",64.98,0],["call",65.22,0],["or",65.54,0],["text",65.72,0],["you",65.98,0]]},{"s":66.22,"e":68.38,"tok":[["at",66.22,0],["least",66.42,0],["30",66.58,0],["minutes",66.84,0],["before",67.08,0],["arriving.",67.46,0]]},{"s":68.38,"e":69.1,"tok":[["Is",68.38,0],["there",68.48,0],["anything",68.6,0],["else",68.9,0]]},{"s":69.1,"e":70.68,"tok":[["I",69.1,0],["can",69.24,0],["help",69.34,0],["you",69.52,0],["with",69.66,0],["today?",69.82,0]]},{"s":70.68,"e":72.24,"tok":[["That's",70.68,0],["it.",70.98,0],["Thank",71.24,0],["you.",71.36,0]]},{"s":72.24,"e":73.44,"tok":[["You're",72.24,0],["very",72.46,0],["welcome!",72.68,0]]},{"s":73.44,"e":75.4,"tok":[["We",73.44,0],["appreciate",73.52,0],["you",73.94,0],["choosing",74.18,0],["[B].",74.63,1]]},{"s":75.4,"e":77.14,"tok":[["Have",75.4,0],["a",75.86,0],["great",76.02,0],["day,",76.16,0],["and",76.44,0],["if",76.74,0],["you",76.86,0],["need",76.98,0]]},{"s":77.14,"e":79.96,"tok":[["anything",77.14,0],["else,",77.58,0],["just",78.22,0],["give",78.3,0],["us",78.48,0],["a",78.62,0],["call.",78.76,0]]}],"lvl":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.01,0.072,0.227,0.429,0.584,0.652,0.646,0.603,0.57,0.577,0.597,0.61,0.618,0.657,0.724,0.791,0.832,0.849,0.851,0.845,0.835,0.824,0.817,0.82,0.831,0.834,0.813,0.77,0.723,0.694,0.683,0.68,0.682,0.689,0.703,0.723,0.749,0.779,0.808,0.829,0.837,0.825,0.787,0.722,0.653,0.609,0.611,0.647,0.697,0.74,0.768,0.778,0.772,0.749,0.706,0.642,0.561,0.474,0.394,0.338,0.325,0.372,0.461,0.546,0.591,0.596,0.589,0.584,0.588,0.6,0.619,0.633,0.629,0.617,0.631,0.686,0.761,0.822,0.854,0.863,0.858,0.848,0.835,0.817,0.796,0.781,0.784,0.798,0.801,0.775,0.722,0.668,0.64,0.642,0.662,0.683,0.695,0.702,0.711,0.726,0.741,0.746,0.733,0.704,0.666,0.632,0.608,0.589,0.565,0.527,0.471,0.404,0.336,0.276,0.224,0.182,0.147,0.118,0.095,0.076,0.073,0.101,0.191,0.338,0.49,0.579,0.602,0.594,0.601,0.63,0.666,0.685,0.678,0.641,0.583,0.53,0.499,0.48,0.454,0.433,0.448,0.514,0.596,0.655,0.673,0.666,0.655,0.64,0.61,0.574,0.559,0.587,0.634,0.657,0.639,0.599,0.574,0.57,0.576,0.578,0.574,0.566,0.56,0.562,0.57,0.579,0.59,0.61,0.648,0.697,0.742,0.768,0.777,0.781,0.787,0.796,0.802,0.8,0.783,0.744,0.691,0.646,0.633,0.658,0.702,0.74,0.756,0.752,0.741,0.739,0.75,0.762,0.764,0.748,0.708,0.65,0.594,0.564,0.559,0.565,0.565,0.558,0.545,0.529,0.506,0.477,0.437,0.387,0.33,0.273,0.222,0.18,0.146,0.117,0.094,0.075,0.06,0.06,0.09,0.177,0.301,0.402,0.442,0.451,0.471,0.51,0.553,0.585,0.604,0.617,0.63,0.647,0.66,0.653,0.625,0.587,0.561,0.539,0.505,0.461,0.434,0.448,0.493,0.55,0.601,0.637,0.651,0.638,0.6,0.539,0.464,0.388,0.32,0.261,0.213,0.172,0.139,0.112,0.09,0.072,0.057,0.046,0.036,0.029,0.023,0.024,0.041,0.096,0.197,0.318,0.422,0.497,0.547,0.577,0.588,0.572,0.529,0.462,0.389,0.32,0.262,0.213,0.173,0.139,0.112,0.09,0.072,0.058,0.047,0.039,0.036,0.052,0.109,0.218,0.332,0.388,0.377,0.333,0.311,0.34,0.438,0.57,0.688,0.76,0.797,0.812,0.813,0.801,0.769,0.712,0.64,0.588,0.583,0.62,0.665,0.689,0.691,0.681,0.668,0.654,0.635,0.607,0.566,0.508,0.438,0.366,0.301,0.245,0.199,0.161,0.13,0.105,0.084,0.067,0.054,0.043,0.036,0.034,0.045,0.08,0.155,0.263,0.378,0.47,0.534,0.574,0.593,0.594,0.584,0.575,0.578,0.589,0.6,0.601,0.596,0.594,0.597,0.601,0.602,0.598,0.585,0.554,0.502,0.434,0.363,0.298,0.243,0.197,0.16,0.129,0.103,0.083,0.07,0.074,0.108,0.181,0.273,0.35,0.389,0.389,0.364,0.334,0.322,0.333,0.354,0.364,0.352,0.319,0.274,0.238,0.229,0.261,0.327,0.401,0.454,0.476,0.476,0.464,0.449,0.43,0.401,0.359,0.306,0.253,0.205,0.166,0.134,0.108,0.086,0.069,0.055,0.044,0.035,0.028,0.022,0.019,0.025,0.058,0.15,0.302,0.472,0.608,0.696,0.736,0.741,0.73,0.723,0.732,0.758,0.789,0.809,0.803,0.763,0.697,0.632,0.593,0.577,0.567,0.541,0.508,0.488,0.504,0.545,0.594,0.636,0.658,0.646,0.602,0.552,0.518,0.492,0.469,0.461,0.489,0.536,0.581,0.614,0.654,0.708,0.767,0.817,0.85,0.862,0.851,0.817,0.767,0.72,0.687,0.666,0.649,0.635,0.632,0.642,0.651,0.643,0.619,0.599,0.598,0.618,0.641,0.654,0.654,0.646,0.634,0.614,0.584,0.556,0.551,0.584,0.642,0.697,0.724,0.712,0.667,0.608,0.568,0.561,0.578,0.584,0.558,0.502,0.442,0.4,0.379,0.37,0.364,0.358,0.352,0.337,0.309,0.267,0.221,0.179,0.147,0.128,0.138,0.188,0.292,0.425,0.555,0.649,0.691,0.679,0.617,0.541,0.487,0.484,0.523,0.577,0.622,0.649,0.656,0.641,0.612,0.585,0.591,0.628,0.678,0.719,0.744,0.752,0.744,0.726,0.704,0.682,0.662,0.64,0.612,0.582,0.562,0.568,0.602,0.641,0.66,0.646,0.616,0.603,0.632,0.683,0.726,0.735,0.713,0.672,0.635,0.598,0.551,0.483,0.407,0.341,0.306,0.313,0.363,0.433,0.496,0.534,0.551,0.552,0.537,0.501,0.441,0.391,0.381,0.434,0.524,0.61,0.663,0.688,0.7,0.706,0.712,0.718,0.721,0.721,0.722,0.725,0.729,0.73,0.726,0.717,0.705,0.692,0.676,0.658,0.642,0.629,0.613,0.592,0.566,0.542,0.533,0.549,0.592,0.646,0.689,0.712,0.715,0.704,0.675,0.627,0.567,0.516,0.483,0.465,0.448,0.421,0.378,0.324,0.268,0.218,0.177,0.147,0.137,0.157,0.207,0.266,0.302,0.302,0.291,0.305,0.36,0.431,0.489,0.516,0.525,0.517,0.491,0.449,0.42,0.434,0.505,0.602,0.687,0.737,0.751,0.731,0.678,0.599,0.51,0.425,0.351,0.291,0.252,0.242,0.266,0.323,0.403,0.49,0.566,0.614,0.625,0.614,0.602,0.611,0.639,0.665,0.663,0.624,0.556,0.484,0.435,0.427,0.458,0.51,0.562,0.599,0.617,0.622,0.62,0.616,0.612,0.607,0.598,0.583,0.555,0.511,0.459,0.416,0.385,0.36,0.33,0.291,0.246,0.202,0.164,0.132,0.106,0.085,0.068,0.054,0.043,0.034,0.027,0.022,0.017,0.014,0.016,0.035,0.088,0.162,0.236,0.302,0.402,0.524,0.637,0.708,0.744,0.755,0.743,0.705,0.657,0.632,0.653,0.701,0.746,0.773,0.782,0.771,0.732,0.66,0.571,0.492,0.449,0.448,0.465,0.477,0.477,0.484,0.515,0.568,0.63,0.683,0.72,0.738,0.735,0.716,0.69,0.665,0.636,0.601,0.565,0.551,0.556,0.569,0.576,0.574,0.569,0.564,0.561,0.559,0.555,0.547,0.533,0.504,0.466,0.443,0.462,0.522,0.599,0.668,0.719,0.75,0.758,0.744,0.716,0.686,0.663,0.648,0.639,0.634,0.633,0.632,0.629,0.612,0.575,0.513,0.438,0.37,0.333,0.339,0.383,0.44,0.494,0.538,0.568,0.569,0.53,0.469,0.415,0.388,0.374,0.352,0.326,0.318,0.345,0.381,0.397,0.382,0.363,0.347,0.326,0.303,0.297,0.328,0.386,0.447,0.49,0.51,0.513,0.5,0.469,0.419,0.358,0.296,0.242,0.197,0.16,0.13,0.105,0.085,0.068,0.054,0.051,0.07,0.129,0.22,0.303,0.346,0.372,0.415,0.489,0.578,0.65,0.678,0.661,0.617,0.576,0.538,0.494,0.446,0.422,0.445,0.501,0.555,0.582,0.588,0.597,0.621,0.651,0.669,0.659,0.629,0.595,0.582,0.581,0.575,0.554,0.53,0.519,0.519,0.516,0.492,0.45,0.412,0.396,0.403,0.416,0.418,0.397,0.367,0.354,0.379,0.428,0.472,0.5,0.528,0.565,0.606,0.64,0.658,0.656,0.633,0.594,0.552,0.517,0.488,0.463,0.448,0.455,0.474,0.486,0.483,0.481,0.499,0.534,0.575,0.611,0.636,0.646,0.634,0.595,0.531,0.454,0.377,0.31,0.254,0.206,0.167,0.135,0.108,0.087,0.07,0.056,0.044,0.036,0.033,0.044,0.086,0.187,0.339,0.496,0.61,0.672,0.689,0.676,0.639,0.58,0.505,0.425,0.351,0.288,0.235,0.191,0.154,0.124,0.1,0.08,0.064,0.051,0.041,0.032,0.026,0.031,0.064,0.168,0.337,0.507,0.61,0.638,0.608,0.54,0.459,0.381,0.313,0.256,0.208,0.168,0.136,0.109,0.088,0.07,0.056,0.056,0.082,0.165,0.301,0.448,0.552,0.604,0.622,0.624,0.608,0.581,0.562,0.581,0.635,0.698,0.737,0.738,0.701,0.634,0.557,0.505,0.502,0.55,0.607,0.633,0.618,0.584,0.556,0.533,0.508,0.491,0.493,0.51,0.534,0.567,0.618,0.684,0.744,0.782,0.796,0.794,0.784,0.774,0.763,0.751,0.738,0.724,0.716,0.716,0.725,0.729,0.718,0.691,0.66,0.635,0.62,0.61,0.603,0.597,0.595,0.598,0.604,0.599,0.57,0.52,0.479,0.472,0.493,0.504,0.481,0.429,0.377,0.345,0.336,0.337,0.335,0.324,0.301,0.27,0.23,0.191,0.154,0.124,0.1,0.08,0.064,0.051,0.048,0.063,0.114,0.213,0.349,0.469,0.532,0.524,0.477,0.442,0.459,0.53,0.619,0.681,0.693,0.661,0.609,0.575,0.578,0.619,0.679,0.739,0.787,0.816,0.83,0.828,0.817,0.798,0.78,0.765,0.746,0.711,0.666,0.633,0.634,0.66,0.676,0.656,0.594,0.52,0.464,0.443,0.445,0.458,0.476,0.494,0.497,0.471,0.417,0.352,0.289,0.235,0.191,0.154,0.124,0.1,0.08,0.064,0.051,0.041,0.032,0.026,0.02,0.017,0.022,0.055,0.155,0.328,0.52,0.664,0.748,0.783,0.779,0.745,0.685,0.609,0.535,0.486,0.474,0.493,0.52,0.537,0.546,0.562,0.601,0.654,0.693,0.698,0.675,0.663,0.687,0.735,0.771,0.78,0.767,0.746,0.713,0.67,0.631,0.617,0.629,0.644,0.647,0.645,0.652,0.676,0.707,0.733,0.745,0.744,0.732,0.717,0.702,0.685,0.664,0.637,0.598,0.545,0.477,0.403,0.334,0.273,0.222,0.18,0.146,0.117,0.094,0.075,0.06,0.048,0.038,0.03,0.024,0.019,0.017,0.024,0.057,0.142,0.264,0.383,0.477,0.565,0.637,0.686,0.713,0.739,0.771,0.809,0.846,0.878,0.903,0.914,0.911,0.892,0.857,0.817,0.787,0.78,0.79,0.804,0.815,0.82,0.818,0.808,0.781,0.73,0.664,0.617,0.621,0.665,0.703,0.701,0.653,0.589,0.541,0.533,0.562,0.605,0.639,0.655,0.663,0.68,0.707,0.734,0.75,0.756,0.754,0.746,0.726,0.686,0.621,0.539,0.475,0.457,0.498,0.563,0.614,0.629,0.63,0.642,0.671,0.705,0.731,0.745,0.75,0.75,0.753,0.765,0.783,0.793,0.79,0.781,0.771,0.763,0.762,0.776,0.802,0.824,0.821,0.793,0.756,0.738,0.738,0.741,0.728,0.691,0.628,0.546,0.46,0.382,0.314,0.257,0.209,0.169,0.136,0.11,0.088,0.07,0.056,0.047,0.05,0.079,0.156,0.282,0.421,0.53,0.594,0.618,0.612,0.584,0.537,0.474,0.403,0.335,0.274,0.223,0.181,0.146,0.118,0.095,0.076,0.061,0.048,0.038,0.031,0.024,0.019,0.015,0.012,0.01,0.008,0.006,0.01,0.034,0.117,0.269,0.437,0.563,0.649,0.718,0.778,0.824,0.852,0.864,0.863,0.844,0.804,0.753,0.715,0.713,0.742,0.77,0.768,0.724,0.653,0.599,0.597,0.65,0.717,0.761,0.778,0.788,0.812,0.84,0.86,0.869,0.867,0.854,0.834,0.825,0.837,0.861,0.881,0.89,0.889,0.878,0.86,0.836,0.801,0.747,0.678,0.622,0.601,0.609,0.62,0.621,0.614,0.61,0.619,0.65,0.705,0.762,0.801,0.81,0.797,0.773,0.752,0.739,0.733,0.725,0.708,0.685,0.657,0.621,0.573,0.508,0.435,0.362,0.297,0.242,0.197,0.159,0.128,0.103,0.083,0.066,0.053,0.042,0.034,0.027,0.031,0.059,0.143,0.283,0.427,0.525,0.588,0.648,0.717,0.784,0.832,0.856,0.861,0.856,0.847,0.832,0.813,0.799,0.801,0.822,0.843,0.841,0.814,0.775,0.754,0.755,0.77,0.782,0.788,0.793,0.8,0.796,0.766,0.701,0.621,0.561,0.541,0.558,0.6,0.663,0.734,0.794,0.832,0.846,0.843,0.827,0.801,0.76,0.7,0.618,0.528,0.441,0.365,0.305,0.287,0.33,0.447,0.595,0.72,0.793,0.821,0.824,0.815,0.805,0.799,0.792,0.782,0.767,0.754,0.749,0.753,0.752,0.728,0.672,0.608,0.577,0.601,0.648,0.686,0.697,0.691,0.666,0.627,0.594,0.594,0.626,0.665,0.691,0.699,0.685,0.643,0.591,0.567,0.601,0.674,0.747,0.792,0.811,0.809,0.781,0.726,0.644,0.553,0.478,0.446,0.468,0.529,0.581,0.606,0.615,0.643,0.683,0.722,0.748,0.766,0.779,0.788,0.802,0.827,0.855,0.878,0.89,0.889,0.882,0.873,0.864,0.856,0.849,0.841,0.833,0.822,0.807,0.794,0.789,0.789,0.785,0.762,0.709,0.641,0.583,0.556,0.55,0.546,0.527,0.486,0.426,0.377,0.371,0.43,0.523,0.616,0.684,0.73,0.758,0.771,0.773,0.77,0.764,0.759,0.759,0.768,0.783,0.797,0.807,0.809,0.807,0.802,0.795,0.784,0.757,0.708,0.644,0.585,0.545,0.508,0.456,0.395,0.362,0.384,0.462,0.558,0.64,0.694,0.728,0.747,0.753,0.749,0.742,0.737,0.74,0.75,0.748,0.72,0.667,0.621,0.608,0.624,0.652,0.679,0.702,0.714,0.714,0.704,0.687,0.661,0.624,0.572,0.506,0.432,0.36,0.295,0.241,0.196,0.158,0.128,0.103,0.082,0.066,0.053,0.042,0.033,0.026,0.026,0.042,0.099,0.219,0.39,0.558,0.685,0.764,0.8,0.807,0.8,0.793,0.797,0.817,0.848,0.879,0.899,0.895,0.861,0.8,0.739,0.706,0.701,0.695,0.664,0.623,0.606,0.641,0.707,0.767,0.795,0.785,0.746,0.691,0.647,0.614,0.587,0.568,0.58,0.619,0.666,0.702,0.731,0.76,0.788,0.809,0.82,0.824,0.82,0.809,0.796,0.785,0.777,0.766,0.748,0.731,0.727,0.739,0.76,0.775,0.779,0.778,0.785,0.804,0.826,0.826,0.792,0.719,0.634,0.568,0.541,0.54,0.55,0.556,0.552,0.53,0.489,0.427,0.359,0.294,0.24,0.195,0.158,0.14,0.155,0.216,0.3,0.376,0.431,0.491,0.57,0.661,0.743,0.8,0.818,0.794,0.739,0.684,0.656,0.651,0.659,0.68,0.704,0.708,0.678,0.632,0.607,0.618,0.633,0.618,0.575,0.544,0.561,0.616,0.678,0.723,0.749,0.751,0.724,0.677,0.639,0.642,0.681,0.729,0.758,0.757,0.723,0.658,0.572,0.482,0.401,0.33,0.27,0.22,0.178,0.144,0.116,0.093,0.075,0.06,0.048,0.049,0.071,0.133,0.23,0.336,0.418,0.469,0.494,0.493,0.468,0.421,0.36,0.299,0.244,0.198,0.16,0.129,0.104,0.083,0.067,0.053,0.042,0.034,0.027,0.021,0.017,0.013,0.011,0.013,0.029,0.087,0.203,0.364,0.523,0.654,0.742,0.792,0.822,0.849,0.882,0.913,0.935,0.943,0.933,0.897,0.841,0.797,0.797,0.829,0.865,0.884,0.889,0.883,0.863,0.822,0.757,0.67,0.575,0.495,0.459,0.484,0.557,0.648,0.725,0.781,0.816,0.83,0.821,0.789,0.753,0.735,0.75,0.773,0.775,0.739,0.681,0.646,0.665,0.732,0.804,0.853,0.866,0.843,0.797,0.756,0.751,0.769,0.786,0.785,0.773,0.761,0.755,0.754,0.741,0.703,0.648,0.612,0.616,0.636,0.633,0.604,0.582,0.602,0.655,0.721,0.781,0.828,0.859,0.87,0.866,0.852,0.826,0.782,0.715,0.628,0.535,0.447,0.37,0.304,0.248,0.202,0.163,0.132,0.118,0.133,0.192,0.272,0.345,0.403,0.482,0.575,0.654,0.693,0.711,0.733,0.766,0.799,0.809,0.795,0.772,0.767,0.784,0.806,0.82,0.829,0.839,0.838,0.815,0.761,0.704,0.677,0.707,0.771,0.837,0.887,0.918,0.935,0.941,0.937,0.928,0.919,0.907,0.882,0.839,0.791,0.763,0.758,0.757,0.737,0.688,0.615,0.529,0.459,0.428,0.453,0.519,0.598,0.666,0.719,0.762,0.796,0.815,0.821,0.82,0.817,0.813,0.795,0.752,0.692,0.648,0.65,0.689,0.735,0.762,0.771,0.768,0.761,0.758,0.761,0.77,0.778,0.783,0.778,0.756,0.706,0.638,0.576,0.538,0.508,0.472,0.445,0.458,0.53,0.629,0.72,0.782,0.817,0.831,0.834,0.838,0.849,0.864,0.876,0.881,0.874,0.854,0.822,0.79,0.759,0.729,0.69,0.638,0.571,0.493,0.413,0.341,0.279,0.228,0.185,0.149,0.134,0.152,0.219,0.325,0.446,0.56,0.659,0.729,0.767,0.788,0.811,0.842,0.871,0.882,0.872,0.852,0.842,0.847,0.86,0.87,0.878,0.883,0.873,0.846,0.809,0.785,0.772,0.76,0.738,0.721,0.716,0.722,0.736,0.76,0.782,0.782,0.753,0.707,0.672,0.659,0.672,0.707,0.752,0.777,0.761,0.696,0.62,0.573,0.583,0.632,0.695,0.746,0.779,0.791,0.779,0.74,0.672,0.586,0.495,0.412,0.34,0.278,0.227,0.184,0.149,0.12,0.096,0.077,0.061,0.056,0.068,0.113,0.194,0.286,0.348,0.36,0.332,0.302,0.304,0.354,0.433,0.51,0.555,0.559,0.528,0.478,0.434,0.419,0.431,0.453,0.462,0.447,0.408,0.364,0.34,0.357,0.404,0.455,0.484,0.483,0.456,0.408,0.348,0.289,0.235,0.191,0.154,0.124,0.1,0.08,0.064,0.051,0.041,0.032,0.026,0.02,0.021,0.036,0.091,0.208,0.38,0.542,0.647,0.7,0.738,0.789,0.846,0.891,0.92,0.938,0.952,0.961,0.966,0.969,0.971,0.97,0.965,0.947,0.914,0.873,0.846,0.835,0.83,0.815,0.789,0.753,0.703,0.637,0.555,0.471,0.4,0.363,0.375,0.437,0.533,0.635,0.715,0.753,0.744,0.7,0.654,0.64,0.651,0.662,0.648,0.619,0.599,0.62,0.67,0.722,0.743,0.724,0.672,0.613,0.569,0.542,0.518,0.496,0.491,0.513,0.56,0.614,0.655,0.675,0.682,0.691,0.711,0.73,0.732,0.712,0.674,0.632,0.591,0.556,0.525,0.498,0.473,0.452,0.433,0.416,0.401,0.388,0.376,0.366,0.357,0.349,0.342,0.336,0.33,0.321,0.304,0.275,0.235,0.194,0.157,0.126,0.102,0.081,0.065,0.052,0.041,0.041,0.066,0.15,0.306,0.484,0.617,0.692,0.73,0.747,0.759,0.778,0.802,0.823,0.825,0.812,0.797,0.8,0.823,0.854,0.876,0.885,0.883,0.874,0.854,0.813,0.748,0.664,0.591,0.555,0.568,0.615,0.67,0.711,0.719,0.693,0.651,0.621,0.612,0.625,0.651,0.69,0.729,0.754,0.753,0.728,0.689,0.659,0.656,0.682,0.722,0.761,0.789,0.794,0.774,0.742,0.729,0.742,0.77,0.795,0.814,0.833,0.857,0.88,0.899,0.907,0.901,0.871,0.811,0.724,0.624,0.53,0.454,0.402,0.386,0.416,0.492,0.575,0.623,0.616,0.58,0.558,0.582,0.639,0.695,0.725,0.73,0.712,0.679,0.638,0.602,0.563,0.526,0.512,0.549,0.624,0.699,0.748,0.769,0.771,0.756,0.724,0.671,0.599,0.516,0.433,0.358,0.294,0.24,0.195,0.158,0.127,0.102,0.082,0.065,0.052,0.042,0.033,0.026,0.021,0.017,0.013,0.01,0.008,0.007,0.005,0.004,0.003,0.003,0.002,0.002,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]}}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 960
 * @framerIntrinsicHeight 540
 */
export default function GarageDoorCall(props: Props) {
    const { call = "1", audio, layout = "auto", autoPlay = false, voiceLabel = "Avoca Voice: Nicole", previewTime = 45, style } = props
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

addPropertyControls(GarageDoorCall, {
    audio: { type: ControlType.File, title: "Audio", allowedFileTypes: ["mp3", "m4a", "wav"] },
    layout: { type: ControlType.Enum, title: "Layout", options: ["auto", "desktop", "mobile"], optionTitles: ["Auto", "Desktop 16:9", "Mobile"], defaultValue: "auto" },
    autoPlay: { type: ControlType.Boolean, title: "Autoplay", defaultValue: false },
    endCard: { type: ControlType.Boolean, title: "End card", defaultValue: true },
    voiceLabel: { type: ControlType.String, title: "Voice label", defaultValue: "Avoca Voice: Nicole" },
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

