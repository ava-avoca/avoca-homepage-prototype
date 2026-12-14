// restoration · real AI call (bleeped). Standalone: paste into Framer as RestorationCall and upload RestorationCall.mp3 in the Audio control.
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

const CALLS: Record<string, CallData> = {"1":{"name":"RestorationCall","tag":"Flooded Home Call","cols":["Issue","Safety","Notes","Appointment"],"lead":0.6,"end":79.96,"total":84.16,"fps":30,"nodes":[6.3,44.4,49.8,63.3,72.6],"ev":[[6.3,0,"val","Flooding"],[13.0,2,"soft","Home"],[15.5,2,"val","Homeowner"],[23.5,0,"val","Water filter leak"],[26.3,0,"val","Filter leak, ~24 hrs"],[37.9,1,"proc","Checking source"],[41.9,1,"val","Water shut off"],[44.4,1,"done","Water shut off"],[49.8,0,"done","Flooding · 6–7 rooms"],[56.3,2,"val","Insurance claim"],[63.3,2,"done","Insurance claim"],[68.4,3,"soft","Work on 1st visit"],[70.2,3,"proc","Notifying technician"],[72.6,3,"done","Tech calls with ETA"]],"spk":[[0.6,3.44,"AI"],[3.94,6.46,"C"],[6.91,8.43,"AI"],[8.83,11.97,"AI"],[12.42,13.0,"C"],[13.45,14.75,"AI"],[15.15,15.45,"C"],[15.9,18.04,"AI"],[18.54,31.67,"C"],[32.17,34.81,"AI"],[35.26,37.3,"C"],[37.75,40.39,"AI"],[40.84,44.31,"C"],[44.76,48.2,"AI"],[48.65,49.85,"C"],[50.3,54.64,"AI"],[55.09,56.25,"C"],[56.7,59.58,"AI"],[60.03,63.09,"C"],[63.54,67.3,"AI"],[67.75,68.37,"C"],[68.82,74.88,"AI"],[75.33,76.43,"C"],[76.88,77.58,"AI"],[77.88,79.96,"AI"]],"caps":[{"s":0.6,"e":2.58,"tok":[["Thank",0.6,0],["you",0.78,0],["for",0.88,0],["calling",1.0,0],["[B].",1.44,1],["This",1.76,0],["is",1.88,0],["Sarah.",2.06,0]]},{"s":2.58,"e":4.3,"tok":[["How",2.58,0],["may",2.68,0],["I",2.8,0],["help",2.9,0],["you",3.0,0],["today?",3.16,0]]},{"s":4.3,"e":6.98,"tok":[["I",4.3,0],["need",4.32,0],["service,",4.56,0],["please,",5.14,0],["for",5.48,0],["some",5.7,0],["flood.",5.96,0]]},{"s":6.98,"e":8.92,"tok":[["I'm",6.98,0],["sorry",7.12,0],["to",7.28,0],["hear",7.42,0],["you're",7.52,0],["dealing",7.74,0],["with",7.92,0],["flooding.",8.12,0]]},{"s":8.92,"e":10.06,"tok":[["Are",8.92,0],["you",8.94,0],["calling",9.06,0],["about",9.28,0],["your",9.48,0],["home,",9.62,0]]},{"s":10.06,"e":12.52,"tok":[["a",10.06,0],["property",10.18,0],["you",10.4,0],["manage,",10.58,0],["or",10.86,0],["a",11.12,0],["business",11.24,0],["location?",11.46,0]]},{"s":12.52,"e":13.46,"tok":[["My",12.52,0],["home.",12.66,0]]},{"s":13.46,"e":15.24,"tok":[["Are",13.46,0],["you",13.58,0],["the",13.68,0],["homeowner",13.82,0],["at",14.06,0],["that",14.3,0],["address?",14.42,0]]},{"s":15.24,"e":15.94,"tok":[["Yes.",15.24,0]]},{"s":15.94,"e":17.14,"tok":[["Could",15.94,0],["you",16.0,0],["please",16.14,0],["describe",16.34,0],["what",16.7,0],["happened",16.86,0]]},{"s":17.14,"e":18.68,"tok":[["with",17.14,0],["the",17.32,0],["flood",17.44,0],["and",17.62,0],["damage?",17.78,0]]},{"s":18.68,"e":23.56,"tok":[["We",18.68,0],["had",18.8,0],["a",19.22,0],["leak",20.18,0],["from",20.68,0],["a",21.18,0],["water",22.68,0],["filter",23.1,0]]},{"s":23.56,"e":25.06,"tok":[["that's",23.56,0],["probably",24.32,0],["been",24.62,0],["happening",24.8,0]]},{"s":25.06,"e":27.2,"tok":[["for",25.06,0],["about",25.34,0],["24",25.54,0],["hours,",25.9,0],["is",26.28,0],["our",26.44,0],["best",26.6,0],["guess,",26.82,0]]},{"s":27.2,"e":30.32,"tok":[["and",27.2,0],["there's",27.88,0],["some",28.64,0],["significant",28.8,0],["flooding",29.98,0]]},{"s":30.32,"e":32.3,"tok":[["in",30.32,0],["about",30.5,0],["half",30.6,0],["the",30.88,0],["main",31.08,0],["floor.",31.28,0]]},{"s":32.3,"e":33.22,"tok":[["Did",32.3,0],["this",32.3,0],["just",32.5,0],["happen",32.68,0],["today,",32.92,0]]},{"s":33.22,"e":35.42,"tok":[["or",33.22,0],["did",33.46,0],["you",33.64,0],["first",33.78,0],["notice",34.0,0],["it",34.22,0],["yesterday?",34.4,0]]},{"s":35.42,"e":37.82,"tok":[["First",35.42,0],["discovered",35.46,0],["it",35.9,0],["about",36.06,0],["half",36.46,0],["an",36.66,0],["hour",36.82,0],["ago.",36.94,0]]},{"s":37.82,"e":38.66,"tok":[["Has",37.82,0],["the",37.92,0],["source",38.08,0],["of",38.24,0],["the",38.38,0],["leak",38.52,0]]},{"s":38.66,"e":40.88,"tok":[["been",38.66,0],["stopped",39.18,0],["or",39.66,0],["repaired",39.86,0],["yet?",40.12,0]]},{"s":40.88,"e":42.02,"tok":[["The",40.88,0],["water's",41.0,0],["been",41.3,0],["turned",41.42,0],["off,",41.68,0]]},{"s":42.02,"e":44.78,"tok":[["but",42.02,0],["the",42.32,0],["leak",42.6,0],["itself",42.78,0],["has",43.18,0],["not",43.36,0],["been",43.5,0],["fixed,",43.68,0],["no.",44.08,0]]},{"s":44.78,"e":46.24,"tok":[["All",44.78,0],["right,",44.92,0],["thanks",45.08,0],["for",45.34,0],["clarifying.",45.5,0]]},{"s":46.24,"e":47.1,"tok":[["How",46.24,0],["many",46.38,0],["rooms",46.54,0],["in",46.72,0],["total",46.92,0]]},{"s":47.1,"e":48.68,"tok":[["were",47.1,0],["affected",47.32,0],["by",47.58,0],["the",47.76,0],["flooding?",47.92,0]]},{"s":48.68,"e":50.36,"tok":[["Probably",48.68,0],["six",48.9,0],["or",49.18,0],["seven.",49.38,0]]},{"s":50.36,"e":51.98,"tok":[["Got",50.36,0],["it.",50.46,0],["Are",50.94,0],["you",51.32,0],["planning",51.46,0],["to",51.64,0],["file",51.84,0]]},{"s":51.98,"e":53.02,"tok":[["a",51.98,0],["claim",52.16,0],["with",52.3,0],["your",52.46,0],["insurance,",52.58,0]]},{"s":53.02,"e":55.16,"tok":[["or",53.02,0],["are",53.48,0],["you",53.72,0],["unsure",53.86,0],["at",54.16,0],["this",54.3,0],["time?",54.42,0]]},{"s":55.16,"e":56.72,"tok":[["File",55.16,0],["a",55.24,0],["claim",55.42,0],["with",55.56,0],["the",55.72,0],["insurance.",55.86,0]]},{"s":56.72,"e":58.15,"tok":[["What's",56.72,0],["the",56.96,0],["name",57.08,0],["of",57.18,0],["your",57.3,0],["insurance",57.45,0],["company,",57.77,0]]},{"s":58.15,"e":60.56,"tok":[["and",58.15,0],["do",58.63,0],["you",58.7,0],["have",58.78,0],["a",58.88,0],["claim",59.0,0],["number",59.14,0],["yet?",59.36,0]]},{"s":60.7,"e":61.52,"tok":[["Travelers,",60.7,0]]},{"s":61.52,"e":63.68,"tok":[["but",61.52,0],["I",61.78,0],["do",61.88,0],["not",61.98,0],["have",62.14,0],["a",62.28,0],["claim",62.42,0],["number",62.54,0],["yet.",62.82,0]]},{"s":63.68,"e":64.66,"tok":[["Appreciate",63.68,0],["it.",63.98,0]]},{"s":64.66,"e":65.82,"tok":[["Do",64.66,0],["you",64.74,0],["want",64.82,0],["the",64.94,0],["crew",65.08,0],["to",65.2,0],["come",65.34,0],["prepared",65.48,0]]},{"s":65.82,"e":67.88,"tok":[["to",65.82,0],["begin",66.0,0],["work",66.18,0],["on",66.4,0],["the",66.56,0],["initial",66.66,0],["visit?",66.94,0]]},{"s":67.88,"e":68.9,"tok":[["Yes,",67.88,0],["please.",68.04,0]]},{"s":68.9,"e":70.9,"tok":[["A",68.9,0],["technician",68.98,0],["will",69.32,0],["give",69.52,0],["you",69.64,0],["a",70.08,0],["call",70.36,0],["soon",70.58,0]]},{"s":70.9,"e":73.16,"tok":[["with",70.9,0],["an",71.14,0],["ETA",71.26,0],["and",71.64,0],["next",72.1,0],["steps.",72.38,0]]},{"s":73.16,"e":73.94,"tok":[["Is",73.16,0],["there",73.34,0],["anything",73.46,0],["else",73.74,0]]},{"s":73.94,"e":75.4,"tok":[["I",73.94,0],["can",74.08,0],["help",74.18,0],["you",74.32,0],["with",74.46,0],["today?",74.6,0]]},{"s":75.4,"e":76.92,"tok":[["That's",75.4,0],["it,",75.66,0],["thank",75.98,0],["you.",76.12,0]]},{"s":76.92,"e":77.9,"tok":[["You're",76.92,0],["very",77.08,0],["welcome.",77.24,0]]},{"s":77.9,"e":79.44,"tok":[["Hope",77.9,0],["things",78.02,0],["get",78.24,0],["back",78.42,0],["to",78.54,0],["normal",78.72,0],["soon.",78.92,0]]},{"s":79.44,"e":80.9,"tok":[["Have",79.44,0],["a",79.52,0],["good",79.64,0],["day.",79.7,0]]}],"lvl":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.001,0.013,0.068,0.166,0.255,0.297,0.31,0.321,0.333,0.337,0.332,0.328,0.335,0.36,0.384,0.384,0.357,0.34,0.362,0.428,0.506,0.567,0.597,0.602,0.587,0.551,0.498,0.434,0.371,0.315,0.269,0.229,0.195,0.166,0.145,0.142,0.166,0.209,0.25,0.272,0.284,0.296,0.306,0.305,0.304,0.321,0.365,0.42,0.469,0.501,0.522,0.53,0.518,0.484,0.43,0.367,0.304,0.248,0.202,0.174,0.177,0.219,0.286,0.358,0.418,0.466,0.505,0.53,0.541,0.547,0.552,0.547,0.519,0.469,0.423,0.399,0.401,0.423,0.458,0.491,0.51,0.518,0.519,0.514,0.493,0.452,0.394,0.331,0.271,0.221,0.179,0.145,0.116,0.094,0.075,0.06,0.048,0.038,0.03,0.024,0.022,0.032,0.068,0.151,0.266,0.368,0.424,0.437,0.437,0.453,0.492,0.537,0.565,0.571,0.569,0.566,0.564,0.558,0.54,0.506,0.453,0.388,0.323,0.264,0.215,0.184,0.189,0.247,0.359,0.487,0.583,0.628,0.632,0.615,0.593,0.574,0.549,0.505,0.441,0.37,0.309,0.276,0.281,0.319,0.368,0.403,0.408,0.383,0.339,0.298,0.285,0.312,0.363,0.404,0.406,0.368,0.312,0.261,0.233,0.233,0.253,0.269,0.265,0.25,0.253,0.297,0.378,0.473,0.556,0.614,0.638,0.628,0.591,0.54,0.482,0.418,0.352,0.29,0.236,0.192,0.155,0.125,0.1,0.08,0.064,0.051,0.041,0.033,0.026,0.022,0.029,0.059,0.13,0.226,0.305,0.351,0.395,0.47,0.575,0.68,0.757,0.799,0.811,0.798,0.771,0.743,0.729,0.731,0.74,0.745,0.746,0.745,0.736,0.714,0.68,0.649,0.627,0.614,0.603,0.591,0.575,0.556,0.531,0.496,0.447,0.386,0.331,0.303,0.314,0.351,0.389,0.413,0.422,0.422,0.407,0.373,0.322,0.268,0.218,0.177,0.143,0.115,0.092,0.074,0.059,0.047,0.038,0.036,0.053,0.106,0.2,0.303,0.373,0.395,0.38,0.359,0.363,0.402,0.463,0.517,0.549,0.558,0.554,0.551,0.555,0.564,0.563,0.549,0.525,0.502,0.481,0.46,0.446,0.444,0.453,0.466,0.478,0.483,0.48,0.464,0.433,0.389,0.34,0.3,0.271,0.25,0.24,0.257,0.314,0.392,0.452,0.473,0.467,0.456,0.449,0.444,0.438,0.431,0.425,0.42,0.415,0.412,0.409,0.405,0.402,0.398,0.386,0.36,0.32,0.276,0.236,0.205,0.188,0.195,0.236,0.304,0.368,0.401,0.406,0.401,0.393,0.38,0.359,0.341,0.328,0.316,0.299,0.287,0.289,0.303,0.312,0.309,0.306,0.314,0.325,0.322,0.302,0.275,0.255,0.243,0.23,0.208,0.177,0.145,0.117,0.094,0.075,0.06,0.048,0.038,0.03,0.024,0.019,0.015,0.012,0.014,0.027,0.071,0.153,0.26,0.354,0.417,0.444,0.444,0.435,0.433,0.44,0.447,0.447,0.44,0.426,0.4,0.359,0.307,0.254,0.207,0.167,0.135,0.108,0.087,0.07,0.056,0.044,0.035,0.028,0.022,0.022,0.038,0.087,0.181,0.295,0.393,0.465,0.514,0.544,0.558,0.561,0.559,0.56,0.566,0.571,0.573,0.574,0.574,0.577,0.585,0.602,0.624,0.641,0.636,0.61,0.577,0.565,0.577,0.604,0.636,0.669,0.69,0.691,0.678,0.665,0.662,0.66,0.639,0.592,0.52,0.44,0.364,0.299,0.244,0.198,0.161,0.129,0.104,0.083,0.067,0.054,0.053,0.076,0.142,0.244,0.346,0.411,0.435,0.426,0.39,0.336,0.279,0.227,0.184,0.149,0.12,0.096,0.077,0.062,0.049,0.039,0.031,0.025,0.027,0.049,0.109,0.198,0.288,0.354,0.387,0.388,0.37,0.363,0.378,0.405,0.419,0.411,0.392,0.381,0.386,0.397,0.395,0.38,0.372,0.396,0.459,0.535,0.593,0.618,0.62,0.612,0.596,0.575,0.556,0.551,0.562,0.566,0.55,0.516,0.487,0.472,0.469,0.466,0.462,0.447,0.423,0.391,0.362,0.33,0.292,0.265,0.266,0.301,0.348,0.384,0.397,0.397,0.391,0.384,0.379,0.377,0.376,0.37,0.36,0.348,0.336,0.319,0.292,0.254,0.212,0.172,0.139,0.112,0.09,0.072,0.057,0.046,0.037,0.029,0.023,0.018,0.015,0.016,0.03,0.083,0.188,0.318,0.426,0.498,0.547,0.576,0.585,0.578,0.565,0.568,0.599,0.654,0.714,0.762,0.79,0.797,0.781,0.743,0.684,0.61,0.534,0.484,0.481,0.529,0.601,0.669,0.718,0.749,0.767,0.777,0.78,0.78,0.778,0.774,0.769,0.762,0.753,0.742,0.727,0.705,0.672,0.623,0.556,0.479,0.401,0.33,0.27,0.22,0.178,0.144,0.118,0.104,0.107,0.132,0.174,0.228,0.289,0.357,0.418,0.456,0.459,0.433,0.395,0.352,0.306,0.258,0.212,0.175,0.159,0.176,0.23,0.308,0.385,0.441,0.475,0.492,0.493,0.474,0.433,0.382,0.348,0.353,0.397,0.46,0.517,0.559,0.589,0.609,0.623,0.629,0.631,0.629,0.627,0.623,0.616,0.606,0.593,0.578,0.561,0.542,0.52,0.494,0.458,0.412,0.357,0.299,0.245,0.199,0.161,0.13,0.105,0.084,0.067,0.054,0.043,0.034,0.027,0.021,0.017,0.014,0.011,0.008,0.007,0.005,0.004,0.005,0.015,0.056,0.163,0.327,0.492,0.612,0.683,0.715,0.719,0.695,0.644,0.591,0.57,0.599,0.652,0.691,0.689,0.656,0.618,0.612,0.645,0.694,0.728,0.732,0.704,0.647,0.569,0.483,0.402,0.331,0.271,0.221,0.179,0.144,0.116,0.093,0.075,0.06,0.048,0.047,0.069,0.139,0.251,0.358,0.406,0.391,0.34,0.282,0.247,0.251,0.309,0.4,0.497,0.575,0.632,0.666,0.679,0.678,0.666,0.655,0.654,0.67,0.693,0.7,0.675,0.617,0.55,0.499,0.477,0.475,0.474,0.458,0.424,0.385,0.359,0.355,0.376,0.421,0.485,0.547,0.58,0.57,0.521,0.458,0.408,0.392,0.407,0.434,0.446,0.431,0.401,0.391,0.423,0.491,0.568,0.633,0.68,0.711,0.727,0.731,0.729,0.725,0.717,0.695,0.657,0.609,0.566,0.535,0.524,0.536,0.571,0.608,0.629,0.633,0.638,0.658,0.686,0.698,0.679,0.625,0.547,0.466,0.415,0.414,0.469,0.553,0.632,0.683,0.703,0.691,0.648,0.577,0.493,0.411,0.339,0.278,0.229,0.197,0.188,0.205,0.243,0.287,0.323,0.346,0.361,0.372,0.379,0.379,0.375,0.368,0.364,0.36,0.356,0.346,0.323,0.287,0.251,0.233,0.248,0.287,0.323,0.331,0.307,0.264,0.218,0.176,0.142,0.115,0.092,0.074,0.059,0.047,0.037,0.03,0.026,0.032,0.053,0.089,0.123,0.134,0.123,0.101,0.081,0.066,0.058,0.056,0.064,0.087,0.14,0.22,0.3,0.351,0.37,0.381,0.391,0.394,0.377,0.336,0.283,0.23,0.187,0.151,0.122,0.098,0.078,0.063,0.05,0.04,0.032,0.025,0.02,0.016,0.015,0.018,0.026,0.035,0.037,0.033,0.035,0.058,0.126,0.239,0.36,0.443,0.484,0.502,0.51,0.513,0.512,0.51,0.504,0.494,0.484,0.483,0.491,0.499,0.498,0.491,0.487,0.495,0.512,0.516,0.491,0.435,0.371,0.317,0.284,0.273,0.281,0.306,0.335,0.358,0.366,0.359,0.338,0.303,0.264,0.24,0.245,0.278,0.329,0.378,0.41,0.415,0.39,0.341,0.285,0.232,0.188,0.152,0.123,0.098,0.079,0.063,0.05,0.04,0.032,0.025,0.02,0.016,0.014,0.017,0.031,0.06,0.093,0.119,0.145,0.173,0.193,0.191,0.173,0.154,0.145,0.144,0.143,0.135,0.131,0.147,0.188,0.235,0.261,0.258,0.251,0.25,0.254,0.249,0.239,0.239,0.262,0.305,0.353,0.387,0.399,0.388,0.362,0.338,0.335,0.356,0.387,0.405,0.4,0.38,0.361,0.342,0.318,0.288,0.261,0.238,0.214,0.189,0.178,0.187,0.206,0.215,0.202,0.176,0.156,0.152,0.163,0.178,0.186,0.185,0.176,0.164,0.151,0.14,0.131,0.127,0.131,0.137,0.136,0.126,0.113,0.107,0.113,0.133,0.165,0.201,0.224,0.224,0.199,0.166,0.134,0.107,0.086,0.069,0.055,0.044,0.035,0.028,0.022,0.018,0.014,0.015,0.031,0.087,0.205,0.346,0.442,0.461,0.427,0.374,0.327,0.288,0.258,0.253,0.296,0.389,0.497,0.582,0.632,0.666,0.694,0.72,0.738,0.74,0.723,0.692,0.656,0.612,0.554,0.481,0.404,0.333,0.29,0.293,0.356,0.455,0.546,0.595,0.609,0.616,0.635,0.661,0.67,0.648,0.604,0.567,0.551,0.556,0.568,0.576,0.576,0.57,0.562,0.547,0.527,0.502,0.483,0.474,0.471,0.465,0.448,0.414,0.365,0.308,0.253,0.206,0.167,0.134,0.108,0.087,0.069,0.055,0.044,0.035,0.028,0.022,0.021,0.031,0.07,0.152,0.247,0.314,0.34,0.351,0.356,0.354,0.356,0.375,0.416,0.454,0.468,0.457,0.435,0.42,0.417,0.423,0.431,0.431,0.428,0.425,0.422,0.404,0.364,0.309,0.254,0.206,0.167,0.135,0.108,0.087,0.07,0.056,0.044,0.035,0.033,0.042,0.074,0.127,0.183,0.217,0.216,0.192,0.158,0.128,0.105,0.092,0.088,0.09,0.104,0.137,0.203,0.29,0.364,0.394,0.383,0.359,0.351,0.364,0.384,0.395,0.388,0.366,0.346,0.35,0.385,0.432,0.466,0.479,0.482,0.49,0.503,0.51,0.501,0.468,0.417,0.355,0.294,0.24,0.195,0.157,0.127,0.102,0.082,0.065,0.052,0.042,0.033,0.028,0.03,0.048,0.097,0.182,0.285,0.388,0.492,0.596,0.689,0.758,0.799,0.81,0.79,0.744,0.689,0.65,0.634,0.628,0.613,0.583,0.553,0.544,0.568,0.61,0.645,0.66,0.665,0.674,0.692,0.712,0.727,0.734,0.729,0.702,0.647,0.568,0.481,0.4,0.332,0.282,0.259,0.271,0.321,0.391,0.45,0.47,0.458,0.437,0.427,0.433,0.44,0.436,0.427,0.43,0.456,0.497,0.529,0.528,0.496,0.451,0.42,0.403,0.385,0.349,0.304,0.276,0.287,0.347,0.429,0.495,0.513,0.491,0.452,0.42,0.397,0.379,0.367,0.37,0.387,0.403,0.407,0.398,0.384,0.369,0.351,0.325,0.289,0.25,0.225,0.227,0.253,0.282,0.291,0.271,0.234,0.196,0.175,0.175,0.194,0.216,0.229,0.231,0.228,0.218,0.2,0.173,0.142,0.115,0.092,0.074,0.059,0.047,0.037,0.03,0.024,0.019,0.015,0.012,0.016,0.042,0.127,0.278,0.455,0.6,0.701,0.759,0.78,0.767,0.721,0.653,0.59,0.555,0.544,0.533,0.509,0.467,0.424,0.391,0.376,0.358,0.335,0.324,0.352,0.42,0.5,0.559,0.574,0.552,0.51,0.475,0.452,0.438,0.423,0.406,0.386,0.362,0.336,0.305,0.269,0.228,0.188,0.152,0.122,0.109,0.126,0.19,0.292,0.397,0.467,0.5,0.511,0.516,0.524,0.538,0.552,0.558,0.55,0.531,0.507,0.487,0.471,0.451,0.427,0.406,0.406,0.429,0.463,0.495,0.518,0.534,0.54,0.541,0.544,0.552,0.549,0.521,0.474,0.436,0.429,0.443,0.445,0.42,0.378,0.34,0.315,0.307,0.316,0.336,0.351,0.349,0.329,0.294,0.255,0.231,0.235,0.266,0.304,0.327,0.333,0.327,0.311,0.283,0.243,0.201,0.163,0.131,0.105,0.085,0.068,0.054,0.043,0.034,0.027,0.022,0.017,0.019,0.036,0.09,0.182,0.277,0.34,0.378,0.403,0.412,0.393,0.347,0.305,0.29,0.309,0.332,0.333,0.309,0.282,0.268,0.262,0.252,0.229,0.211,0.221,0.282,0.383,0.487,0.552,0.575,0.574,0.57,0.568,0.565,0.553,0.525,0.48,0.418,0.352,0.289,0.236,0.191,0.155,0.125,0.1,0.08,0.064,0.051,0.041,0.033,0.029,0.037,0.072,0.146,0.24,0.316,0.356,0.373,0.374,0.357,0.319,0.27,0.221,0.179,0.145,0.117,0.094,0.075,0.06,0.048,0.038,0.03,0.024,0.019,0.015,0.012,0.01,0.012,0.03,0.089,0.2,0.327,0.42,0.462,0.46,0.437,0.429,0.458,0.509,0.553,0.571,0.568,0.556,0.543,0.522,0.49,0.459,0.453,0.484,0.537,0.587,0.617,0.629,0.62,0.589,0.537,0.484,0.45,0.44,0.441,0.438,0.427,0.412,0.388,0.359,0.335,0.332,0.345,0.361,0.365,0.352,0.324,0.29,0.267,0.269,0.297,0.338,0.375,0.396,0.398,0.38,0.346,0.298,0.247,0.201,0.163,0.133,0.109,0.098,0.108,0.146,0.212,0.296,0.383,0.463,0.528,0.576,0.605,0.612,0.601,0.578,0.557,0.54,0.525,0.508,0.493,0.48,0.47,0.461,0.449,0.429,0.397,0.364,0.348,0.371,0.427,0.491,0.528,0.522,0.485,0.438,0.391,0.342,0.289,0.241,0.208,0.192,0.189,0.189,0.182,0.166,0.142,0.116,0.093,0.075,0.06,0.048,0.038,0.03,0.024,0.019,0.015,0.012,0.014,0.028,0.08,0.184,0.317,0.431,0.509,0.555,0.572,0.557,0.516,0.468,0.436,0.424,0.423,0.422,0.418,0.412,0.404,0.387,0.361,0.336,0.324,0.326,0.331,0.329,0.315,0.293,0.275,0.269,0.276,0.286,0.293,0.292,0.28,0.255,0.218,0.18,0.145,0.117,0.094,0.075,0.06,0.048,0.038,0.03,0.024,0.019,0.015,0.012,0.015,0.033,0.092,0.193,0.286,0.317,0.31,0.308,0.346,0.406,0.466,0.511,0.545,0.57,0.588,0.599,0.605,0.608,0.619,0.642,0.666,0.678,0.674,0.652,0.618,0.586,0.572,0.579,0.592,0.589,0.56,0.508,0.444,0.387,0.352,0.338,0.328,0.307,0.275,0.247,0.23,0.225,0.229,0.237,0.241,0.235,0.218,0.194,0.175,0.169,0.177,0.194,0.217,0.244,0.272,0.294,0.302,0.297,0.288,0.29,0.311,0.349,0.392,0.427,0.443,0.44,0.416,0.374,0.334,0.317,0.336,0.372,0.403,0.421,0.437,0.458,0.475,0.488,0.5,0.519,0.539,0.554,0.56,0.557,0.54,0.503,0.445,0.377,0.312,0.255,0.207,0.168,0.135,0.109,0.087,0.07,0.056,0.044,0.035,0.032,0.043,0.081,0.156,0.247,0.319,0.357,0.368,0.358,0.332,0.298,0.267,0.263,0.306,0.405,0.529,0.638,0.703,0.728,0.724,0.707,0.693,0.686,0.68,0.667,0.651,0.638,0.626,0.608,0.573,0.519,0.452,0.381,0.315,0.257,0.209,0.169,0.137,0.11,0.088,0.071,0.056,0.045,0.036,0.028,0.023,0.018,0.014,0.011,0.015,0.039,0.115,0.251,0.409,0.536,0.618,0.661,0.681,0.689,0.692,0.693,0.692,0.686,0.673,0.656,0.639,0.626,0.617,0.604,0.58,0.542,0.5,0.474,0.468,0.477,0.484,0.485,0.481,0.477,0.471,0.462,0.453,0.449,0.452,0.461,0.467,0.47,0.474,0.479,0.478,0.46,0.418,0.36,0.299,0.244,0.198,0.16,0.129,0.104,0.083,0.067,0.053,0.042,0.034,0.027,0.029,0.046,0.085,0.136,0.186,0.25,0.328,0.402,0.437,0.439,0.435,0.444,0.463,0.474,0.467,0.448,0.426,0.402,0.369,0.326,0.276,0.227,0.184,0.148,0.12,0.096,0.077,0.061,0.049,0.039,0.031,0.025,0.02,0.017,0.02,0.037,0.08,0.153,0.242,0.333,0.407,0.445,0.444,0.419,0.391,0.358,0.316,0.276,0.261,0.29,0.353,0.423,0.469,0.476,0.453,0.42,0.4,0.402,0.416,0.419,0.409,0.391,0.369,0.337,0.301,0.281,0.297,0.352,0.421,0.471,0.488,0.482,0.465,0.449,0.435,0.424,0.412,0.4,0.393,0.393,0.393,0.39,0.394,0.416,0.454,0.48,0.476,0.444,0.41,0.389,0.38,0.371,0.36,0.345,0.33,0.317,0.307,0.3,0.29,0.273,0.259,0.258,0.269,0.278,0.28,0.284,0.299,0.313,0.316,0.316,0.324,0.337,0.337,0.314,0.273,0.226,0.184,0.149,0.12,0.096,0.077,0.062,0.049,0.039,0.031,0.025,0.02,0.018,0.023,0.048,0.112,0.227,0.366,0.476,0.523,0.504,0.445,0.378,0.337,0.34,0.387,0.454,0.511,0.534,0.519,0.472,0.406,0.338,0.277,0.226,0.183,0.148,0.119,0.096,0.077,0.061,0.049,0.039,0.031,0.034,0.056,0.11,0.179,0.239,0.292,0.346,0.389,0.405,0.418,0.451,0.499,0.534,0.538,0.522,0.5,0.486,0.482,0.487,0.491,0.496,0.507,0.528,0.541,0.524,0.473,0.403,0.333,0.273,0.222,0.18,0.145,0.117,0.097,0.091,0.11,0.162,0.238,0.304,0.326,0.302,0.256,0.208,0.182,0.187,0.219,0.248,0.246,0.229,0.232,0.286,0.376,0.466,0.515,0.514,0.478,0.431,0.401,0.397,0.416,0.442,0.464,0.479,0.487,0.489,0.485,0.472,0.449,0.418,0.389,0.362,0.336,0.311,0.298,0.301,0.311,0.312,0.304,0.298,0.304,0.328,0.367,0.409,0.445,0.469,0.478,0.47,0.442,0.4,0.359,0.331,0.321,0.326,0.341,0.363,0.387,0.405,0.411,0.401,0.376,0.345,0.318,0.302,0.292,0.28,0.26,0.235,0.209,0.183,0.164,0.154,0.155,0.161,0.162,0.154,0.138,0.12,0.104,0.09,0.077,0.066,0.056,0.046,0.037,0.03,0.024,0.019,0.015,0.012,0.009,0.007,0.008,0.016,0.043,0.092,0.149,0.2,0.259,0.326,0.386,0.425,0.441,0.444,0.433,0.411,0.385,0.369,0.367,0.377,0.396,0.426,0.458,0.471,0.455,0.421,0.395,0.389,0.392,0.391,0.382,0.372,0.367,0.374,0.391,0.403,0.394,0.365,0.338,0.324,0.333,0.361,0.389,0.392,0.365,0.329,0.312,0.327,0.367,0.416,0.45,0.453,0.424,0.372,0.313,0.256,0.208,0.169,0.136,0.11,0.088,0.07,0.056,0.045,0.036,0.028,0.027,0.038,0.072,0.132,0.199,0.24,0.242,0.224,0.223,0.273,0.379,0.511,0.624,0.691,0.714,0.696,0.642,0.572,0.514,0.492,0.504,0.529,0.545,0.538,0.508,0.475,0.469,0.499,0.545,0.575,0.575,0.543,0.49,0.424,0.355,0.291,0.238,0.193,0.156,0.126,0.101,0.081,0.065,0.052,0.041,0.033,0.026,0.028,0.051,0.121,0.231,0.345,0.434,0.525,0.623,0.714,0.774,0.8,0.802,0.792,0.779,0.762,0.731,0.68,0.616,0.551,0.487,0.421,0.353,0.289,0.236,0.192,0.155,0.125,0.1,0.08,0.066,0.069,0.099,0.158,0.214,0.228,0.216,0.212,0.243,0.289,0.329,0.344,0.335,0.321,0.323,0.345,0.373,0.397,0.427,0.462,0.48,0.462,0.418,0.381,0.373,0.394,0.432,0.469,0.499,0.518,0.53,0.535,0.533,0.516,0.484,0.445,0.415,0.401,0.402,0.409,0.414,0.413,0.402,0.375,0.334,0.283,0.246,0.241,0.277,0.335,0.385,0.411,0.426,0.442,0.461,0.472,0.476,0.484,0.501,0.515,0.513,0.494,0.459,0.411,0.353,0.294,0.24,0.195,0.157,0.127,0.102,0.082,0.065,0.052,0.042,0.033,0.026,0.021,0.017,0.013,0.01,0.008,0.007,0.005,0.004,0.003,0.003,0.002,0.002,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]}}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 960
 * @framerIntrinsicHeight 540
 */
export default function RestorationCall(props: Props) {
    const { call = "1", audio, layout = "auto", autoPlay = false, voiceLabel = "Avoca Voice: Sarah", previewTime = 45, style } = props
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

addPropertyControls(RestorationCall, {
    audio: { type: ControlType.File, title: "Audio", allowedFileTypes: ["mp3", "m4a", "wav"] },
    layout: { type: ControlType.Enum, title: "Layout", options: ["auto", "desktop", "mobile"], optionTitles: ["Auto", "Desktop 16:9", "Mobile"], defaultValue: "auto" },
    autoPlay: { type: ControlType.Boolean, title: "Autoplay", defaultValue: false },
    endCard: { type: ControlType.Boolean, title: "End card", defaultValue: true },
    voiceLabel: { type: ControlType.String, title: "Voice label", defaultValue: "Avoca Voice: Sarah" },
    previewTime: { type: ControlType.Number, title: "Canvas frame", min: 0, max: 100, step: 0.5, unit: "s", defaultValue: 45 },
})

// ---------------------------------------------------------------------------------------------------------------
type Call = (typeof CALLS)[string]
const SAND = "#EFE8DC", NAVY = "#0D204F", BLUE = "#0072CE", CREAM = "#F5F2ED", GRAY = "#A29D94", LINE = "#CDC6B9", TRACK = "#A9ABB4"
const FONT = '"Instrument Sans", "Inter", system-ui, sans-serif'
const PAT = [0.32, 0.55, 0.8, 1, 0.78, 0.52, 0.3]
const LAG = [0.1, 0.066, 0.033, 0, 0.033, 0.066, 0.1]
const FLEX = [1.05, 0.9, 0.95, 1.25]
const CICON: Record<string, string> = { Customer: "user", Issue: "triangle-exclamation", "Service area": "location-dot", Notes: "clipboard", Fee: "tag", Safety: "shield-check", Appointment: "calendar" }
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
const ICONS: Record<string, { vb: string; d: string }> = {"sl:play":{"vb":"0 0 504 540","d":"M72 90c0-25.6 13.6-49.2 35.7-62.2s49.4-13.1 71.6-.6l288 162C490 202 504 226 504 252l0 36c0 26-14 50-36.7 62.8l-288 162c-22.3 12.5-49.6 12.3-71.6-.6S72 475.6 72 450L72 90zm53.8 355.1c11 6.5 24.7 6.6 35.8 .3l288-162C461 277 468 265 468 252s-7-25-18.4-31.4l-288-162c-11.1-6.3-24.8-6.2-35.8 .3S108 77.2 108 90l0 324c0 12.8 6.8 24.6 17.8 31.1z"},"slp:play":{"vb":"0 0 504 540","d":"M107.7 63.8c22.1-12.9 49.4-13.1 71.6-.6l288 162C490 238 504 262 504 288s-14 50-36.7 62.8l-288 162c-22.3 12.5-49.6 12.3-71.6-.6S72 475.6 72 450l0-324c0-25.6 13.6-49.2 35.7-62.2zm54 30.8c-11.1-6.3-24.8-6.2-35.8 .3S108 113.2 108 126l0 324c0 12.8 6.8 24.6 17.8 31.1s24.7 6.6 35.8 .3l288-162C461 313 468 301 468 288s-7-25-18.4-31.4l-288-162z"},"sl:pause":{"vb":"0 0 432 540","d":"M72 36C32.2 36 0 68.2 0 108L0 432c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-324c0-39.8-32.2-72-72-72L72 36zM36 396l0-288c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36zM306 36c-39.8 0-72 32.2-72 72l0 324c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-324c0-39.8-32.2-72-72-72l-54 0zm90 72l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36z"},"slp:pause":{"vb":"0 0 432 540","d":"M72 72C32.2 72 0 104.2 0 144L0 432c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-288c0-39.8-32.2-72-72-72L72 72zM36 144c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288zM306 72c-39.8 0-72 32.2-72 72l0 288c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-288c0-39.8-32.2-72-72-72l-54 0zm-36 72c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288z"},"sl:forward":{"vb":"0 0 576 540","d":"M288 189L151.2 86.4c-21.8-16.4-51-19-75.4-6.8S36 116.7 36 144l0 252c0 27.3 15.4 52.2 39.8 64.4s53.6 9.6 75.4-6.8L288 351 288 396c0 27.3 15.4 52.2 39.8 64.4s53.6 9.6 75.4-6.8l144-108C565.3 332 576 310.7 576 288l0-36c0-22.7-10.7-44-28.8-57.6l-144-108c-21.8-16.4-51-19-75.4-6.8S288 116.7 288 144l0 45zM129.6 115.2l144 108C282.7 230 288 240.7 288 252s-5.3 22-14.4 28.8l-144 108c-10.9 8.2-25.5 9.5-37.7 3.4S72 373.6 72 360l0-216c0-13.6 7.7-26.1 19.9-32.2s26.8-4.8 37.7 3.4zM324 144c0-13.6 7.7-26.1 19.9-32.2s26.8-4.8 37.7 3.4l144 108C534.7 230 540 240.7 540 252s-5.3 22-14.4 28.8l-144 108c-10.9 8.2-25.5 9.5-37.7 3.4S324 373.6 324 360l0-216z"},"slp:forward":{"vb":"0 0 576 540","d":"M151.2 453.6c-21.8 16.4-51 19-75.4 6.8S36 423.3 36 396l0-216c0-27.3 15.4-52.2 39.8-64.4s53.6-9.6 75.4 6.8L288 225 288 180c0-27.3 15.4-52.2 39.8-64.4s53.6-9.6 75.4 6.8l144 108C565.3 244 576 265.3 576 288s-10.7 44-28.8 57.6l-144 108c-21.8 16.4-51 19-75.4 6.8S288 423.3 288 396l0-45-136.8 102.6zM324 396c0 13.6 7.7 26.1 19.9 32.2s26.8 4.8 37.7-3.4l144-108C534.7 310 540 299.3 540 288s-5.3-22-14.4-28.8l-144-108c-10.9-8.2-25.5-9.5-37.7-3.4S324 166.4 324 180l0 216zM288 288c0-11.3-5.3-22-14.4-28.8l-144-108c-10.9-8.2-25.5-9.5-37.7-3.4S72 166.4 72 180l0 216c0 13.6 7.7 26.1 19.9 32.2s26.8 4.8 37.7-3.4l144-108C282.7 310 288 299.3 288 288z"},"s:calendar":{"vb":"0 0 448 512","d":"M144 0l0 64 160 0 0-64 48 0 0 64 96 0 0 416-448 0 0-416 96 0 0-64 48 0zm0 112l-96 0 0 64 352 0 0-64-256 0zM48 224l0 208 352 0 0-208-352 0z"},"s:shield-check":{"vb":"0 0 512 512","d":"M267.6 4.5l207.5 80.5 19.2 7.4 1.2 20.5c2.9 50-4.9 126.3-37.3 200.9-32.7 75.2-91.1 150-189.4 192.5l-12.7 5.5-12.7-5.5C144.9 463.9 86.6 389.2 53.9 313.9 21.5 239.3 13.7 162.9 16.6 113L17.8 92.5 37 85 244.5 4.5 256 0 267.6 4.5zM64.1 126C63.1 169.5 71 232.9 97.9 294.8 126.1 359.7 175 422.4 256 459.6 337.1 422.4 385.9 359.7 414.2 294.8 441 232.9 449 169.5 448 126L256 51.5 64.1 126zm302.3 44.7L352.3 190.1 249.8 330.9 233 354c-8.8-9.1-30.9-32-66.2-68.6l-16.7-17.3 34.5-33.3c9.5 9.8 23.9 24.7 43.2 44.7l85.6-117.7 14.1-19.4 38.8 28.2z"},"s:circle":{"vb":"0 0 512 512","d":"M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"},"s:clipboard":{"vb":"0 0 384 512","d":"M80 144l0-64-32 0 0 384 288 0 0-384-32 0 0 64-224 0zM80 32l0-32 224 0 0 32 80 0 0 480-384 0 0-480 80 0zM256 48l-128 0 0 48 128 0 0-48z"},"s:location-dot":{"vb":"0 0 384 512","d":"M48 188.6c0 28.1 9.1 61 25.6 96.5 16.3 35.1 38.4 70.1 61.3 101.5 20.3 28 40.8 52.5 57.2 71.1 16.4-18.6 36.8-43.1 57.2-71.1 22.9-31.4 45-66.4 61.3-101.5 16.4-35.5 25.6-68.4 25.6-96.5 0-76.8-63.7-140.6-144-140.6S48 111.7 48 188.6zm336 0c0 111.2-104.3 242.8-159.1 304.4-10.2 11.5-18.7 20.5-24.5 26.5-5.3 5.5-8.4 8.5-8.4 8.5s-3-3-8.4-8.5C177.8 513.5 169.3 504.4 159.1 493 104.3 431.4 0 299.8 0 188.6 0 84.4 86 0 192 0S384 84.4 384 188.6zM224 192a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm-112 0a80 80 0 1 1 160 0 80 80 0 1 1 -160 0z"},"s:tag":{"vb":"0 0 576 512","d":"M72.4 16l-24 0 0 257.9 7 7 224 224 17 17 17-17 224-224 17-17-17-17-224-224-7-7-233.9 0zm24 238.1l0-190.1 190.1 0 200 200-190.1 190.1-200-200zm80-78.1a32 32 0 1 0 0-64 32 32 0 1 0 0 64z"},"s:triangle-exclamation":{"vb":"0 0 576 512","d":"M315.4 33.9L533.7 432 560 480 16 480 42.3 432 260.6 33.9 288-16 315.4 33.9zM97.1 432L478.9 432 288 83.8 97.1 432zM316 396l-56 0 0-56 56 0 0 56zm-8.8-84l-38.4 0-12.8-120 64 0-12.8 120z"},"s:user":{"vb":"0 0 448 512","d":"M144 128a80 80 0 1 1 160 0 80 80 0 1 1 -160 0zM50.2 512l49.2-160 249.1 0 49.2 160 50.2 0-64-208-320 0-64 208 50.2 0zM224 256a128 128 0 1 0 0-256 128 128 0 1 0 0 256z"},"s:wrench":{"vb":"0 0 576 512","d":"M544 160.4c.1 2.5 .2 5 .2 7.6 0 92.8-75.2 168-168 168-16.6 0-32.7-2.4-47.9-6.9-283 283-175.2 175.2-216.1 216.1-.9-.9-33-33-96.2-96.2L-1 432c7.5-7.5 26.4-26.4 56.6-56.6L215.1 215.9c-4.5-15.2-6.9-31.3-6.9-47.9 0-92.8 75.2-168 168-168 .3 0 .5 0 .8 0 26.8 .1 52.2 6.5 74.7 17.9l1.2 .6c9.3 4.8 18 10.3 26.2 16.7-5.4 5.4-37 37-94.8 94.8l0 30.1 30.1 0c57.9-57.9 89.5-89.5 94.8-94.8 6.3 8.2 11.9 16.9 16.7 26.2l.6 1.2c10.4 20.6 16.6 43.6 17.7 67.9zM256.1 168c0 16 3.1 31.3 8.8 45.2l6 14.8-11.3 11.3-170.2 170.2-22.6 22.6 45.3 45.3 22.6-22.6 170.2-170.2 11.3-11.3 14.8 6c13.9 5.7 29.2 8.8 45.2 8.8 66.3 0 120-53.7 120-120 0-6.9-.6-13.7-1.7-20.3l-53.3 53.3-7 7-97.9 0 0-97.9 7-7 53.3-53.3c-6.6-1.1-13.4-1.7-20.3-1.7-66.3 0-120 53.7-120 120z"}}

const LOGO_SVG = "<svg viewBox=\"0 0 119 30\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path d=\"M15.6432 7.27325L15.4479 7.25825C11.3215 7.07296 7.21526 6.38192 3.24418 5.20512C4.70642 6.86265 8.86279 11.7752 11.1763 16.6376L11.2314 16.7528C12.9891 20.2081 14.3562 23.8587 15.2676 27.6445C16.1539 25.0855 18.167 19.7874 20.9012 15.7913L21.0114 15.6261C23.1697 12.2309 25.7286 9.09104 28.6531 6.30177C25.964 6.80253 20.4255 7.65885 15.6482 7.27325H15.6432Z\" fill=\"#0D204F\"/>\n<path d=\"M20.9811 17.9847C18.8479 21.5502 17.2554 25.7166 16.4492 28.0551L16.1488 28.9215C16.5594 29.8078 17.7262 30.1033 18.4974 29.4273C20.0698 28.0602 21.6371 26.6931 23.2096 25.321C23.6452 24.9404 23.8255 24.3495 23.6753 23.7936C23.0443 21.445 22.4133 19.0964 21.7824 16.7478L20.9861 17.9998L20.9761 17.9847H20.9811Z\" fill=\"#0D204F\"/>\n<path d=\"M1.33123 4.9248C0.499954 5.02495 -0.146023 5.81617 0.0292452 6.71254C0.429858 8.75567 0.830448 10.8038 1.22605 12.8469C1.33622 13.4128 1.7619 13.8685 2.31775 14.0137C4.67636 14.6447 7.03996 15.2757 9.39857 15.9066C7.04496 11.545 3.43445 7.30846 2.30773 6.02649L1.33123 4.91982V4.9248Z\" fill=\"#0D204F\"/>\n<path d=\"M17.591 6.11172C21.6823 6.18183 26.0189 5.5158 28.4176 5.07012L29.5894 4.85479C30.2604 4.05858 29.9449 2.81166 28.9334 2.46613C26.9654 1.79009 24.9924 1.11407 23.0243 0.438031C22.4785 0.252747 21.8726 0.392947 21.467 0.798568C19.7243 2.54624 17.9766 4.28892 16.234 6.0366L17.606 6.09669L17.596 6.11671L17.591 6.11172Z\" fill=\"#0D204F\"/>\n<path d=\"M41.1007 22.5822C41.7317 20.9046 43.3491 19.7028 45.2471 19.7028C47.145 19.7028 48.7624 20.9046 49.3934 22.5822H52.7185L47.3252 7.56924C47.18 7.17363 46.8044 6.90822 46.3838 6.90822H44.1353C43.7147 6.90822 43.3341 7.17363 43.1939 7.56924L37.8007 22.5822H41.1007ZM42.9836 17.0838L45.2471 10.5338L47.165 16.0773L47.7709 17.8399C46.9897 17.5244 46.1384 17.3492 45.2471 17.3492C44.3557 17.3492 43.5094 17.5244 42.7282 17.8399L42.9886 17.0888L42.9836 17.0838Z\" fill=\"#0D204F\"/>\n<path d=\"M72.9596 21.706C71.7327 21.0199 70.7612 20.0634 70.0452 18.8466C69.3291 17.6297 68.9685 16.2476 68.9685 14.7102C68.9685 13.1729 69.3291 11.8158 70.0452 10.594C70.7612 9.37709 71.7327 8.42062 72.9596 7.73457C74.1865 7.04852 75.5335 6.70299 76.9958 6.70299C78.458 6.70299 79.8251 7.04852 81.042 7.73457C82.2589 8.42062 83.2253 9.37709 83.9364 10.594C84.6475 11.8108 85.003 13.1829 85.003 14.7102C85.003 16.2376 84.6475 17.6297 83.9364 18.8466C83.2253 20.0634 82.2589 21.0199 81.032 21.706C79.8051 22.392 78.458 22.7375 76.9958 22.7375C75.5335 22.7375 74.1865 22.392 72.9596 21.706ZM79.4846 19.2923C80.2007 18.8666 80.7616 18.2557 81.1672 17.4645C81.5728 16.6732 81.7731 15.7519 81.7731 14.7053C81.7731 13.6587 81.5728 12.7422 81.1672 11.956C80.7616 11.1698 80.2007 10.5689 79.4846 10.1483C78.7685 9.72762 77.9372 9.52231 76.9958 9.52231C76.0543 9.52231 75.218 9.73263 74.4969 10.1483C73.7758 10.5639 73.205 11.1698 72.8044 11.956C72.3987 12.7422 72.1984 13.6587 72.1984 14.7053C72.1984 15.7519 72.3987 16.6732 72.8044 17.4645C73.21 18.2557 73.7708 18.8666 74.4969 19.2923C75.2231 19.7179 76.0543 19.9332 76.9958 19.9332C77.9372 19.9332 78.7685 19.7179 79.4846 19.2923Z\" fill=\"#0D204F\"/>\n<path d=\"M87.8425 10.5888C88.5385 9.37193 89.4849 8.42047 90.6918 7.73943C91.8936 7.05838 93.2457 6.71787 94.738 6.71787C96.4857 6.71787 98.018 7.16856 99.335 8.06494C100.652 8.96131 101.568 10.2032 102.094 11.7906H99.5854C98.9795 11.7906 98.3986 11.5302 98.033 11.0495C97.7376 10.6589 97.382 10.3484 96.9714 10.108C96.3204 9.73247 95.5693 9.54719 94.718 9.54719C93.8066 9.54719 92.9953 9.75752 92.2842 10.1882C91.5732 10.6138 91.0223 11.2147 90.6267 11.9959C90.2311 12.7771 90.0308 13.6835 90.0308 14.7301C90.0308 15.7767 90.2311 16.6731 90.6267 17.4543C91.0223 18.2355 91.5782 18.8464 92.2842 19.2721C92.9903 19.6977 93.8066 19.9131 94.718 19.9131C95.5693 19.9131 96.3204 19.7228 96.9714 19.3422C97.382 19.1018 97.7376 18.7863 98.033 18.3958C98.3986 17.915 98.9845 17.6496 99.5904 17.6496H102.099C101.573 19.252 100.662 20.4939 99.35 21.3853C98.043 22.2767 96.5057 22.7224 94.738 22.7224C93.2407 22.7224 91.8936 22.3818 90.6918 21.7008C89.4899 21.0198 88.5385 20.0733 87.8425 18.8615C87.1464 17.6496 86.8009 16.2725 86.8009 14.7351C86.8009 13.1978 87.1464 11.8157 87.8425 10.5988V10.5888Z\" fill=\"#0D204F\"/>\n<path d=\"M107.382 22.5822C108.013 20.9046 109.631 19.7028 111.529 19.7028C113.426 19.7028 115.044 20.9046 115.675 22.5822H119L113.607 7.56924C113.461 7.17363 113.086 6.90822 112.665 6.90822H110.417C109.996 6.90822 109.616 7.17363 109.475 7.56924L104.082 22.5822H107.382ZM109.265 17.0838L111.529 10.5338L113.446 16.0773L113.792 17.0838L114.052 17.8399C113.271 17.5244 112.42 17.3492 111.529 17.3492C110.637 17.3492 109.791 17.5244 109.01 17.8399L109.27 17.0888L109.265 17.0838Z\" fill=\"#0D204F\"/>\n<path d=\"M67.6663 6.92327L62.1679 21.9212C62.0227 22.3168 61.6471 22.5772 61.2264 22.5772H58.8128C58.3921 22.5772 58.0166 22.3168 57.8713 21.9212L52.3729 6.92327H55.022C55.4476 6.92327 55.8282 7.1937 55.9684 7.59932L60.0396 19.3723L64.0908 7.59932C64.2311 7.1937 64.6117 6.92327 65.0373 6.92327H67.6663Z\" fill=\"#0D204F\"/>\n</svg>"

