// pest-control · real AI call (bleeped). Standalone: paste into Framer as PestControlCall and upload PestControlCall.mp3 in the Audio control.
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

const CALLS: Record<string, CallData> = {"1":{"name":"PestControlCall","tag":"Mouse in the Attic Call","cols":["Customer","Issue","Fee","Appointment"],"lead":0.6,"end":74.288,"total":78.49,"fps":30,"nodes":[7.0,19.5,37.5,51.6,57.9],"ev":[[7.0,1,"val","Mouse in the attic"],[13.1,0,"proc","Checking account"],[17.0,0,"val","Existing customer"],[19.5,0,"done","Existing customer"],[27.5,1,"done","Mouse in the attic"],[28.2,3,"soft","ASAP"],[35.1,0,"proc","Checking ZIP"],[37.5,0,"done","Existing · In area"],[38.8,3,"proc","Checking schedule"],[43.1,2,"proc","Checking fees"],[49.5,3,"soft","Tomorrow, Mon Nov 9"],[51.6,3,"val","Tomorrow · 1–5 PM"],[53.4,2,"val","No service fee"],[54.0,2,"done","No service fee"],[57.9,3,"done","Booked · Mon 1–5 PM"]],"spk":[[0.6,4.08,"AI"],[4.58,5.84,"C"],[6.19,7.3,"C"],[7.6,9.04,"C"],[9.49,16.14,"AI"],[16.59,17.36,"C"],[17.81,26.61,"AI"],[27.06,28.47,"C"],[28.92,29.46,"AI"],[29.76,31.04,"AI"],[31.49,34.48,"AI"],[34.93,35.93,"C"],[36.38,37.78,"AI"],[38.18,42.49,"AI"],[42.79,45.0,"AI"],[45.4,45.88,"C"],[46.33,56.1,"AI"],[56.55,57.0,"C"],[57.45,67.51,"AI"],[67.96,69.59,"C"],[70.04,74.29,"AI"]],"caps":[{"s":0.6,"e":2.26,"tok":[["Thank",0.6,0],["you",0.88,0],["for",1.04,0],["calling",1.18,0],["[B].",1.52,1]]},{"s":2.26,"e":4.63,"tok":[["This",2.26,0],["is",2.46,0],["Sarah.",2.68,0],["How",3.12,0],["may",3.2,0],["I",3.36,0],["help",3.48,0],["you",3.62,0],["today?",3.76,0]]},{"s":4.63,"e":6.2,"tok":[["Good",4.63,0],["morning,",4.84,0],["Sarah.",5.32,0]]},{"s":6.2,"e":7.64,"tok":[["A",6.2,0],["mouse",6.32,0],["in",6.68,0],["the",6.8,0],["attic.",6.92,0]]},{"s":7.64,"e":9.58,"tok":[["I",7.64,0],["need",7.74,0],["them",7.86,0],["to",8.06,0],["come",8.26,0],["to",8.4,0],["remove",8.6,0],["it.",8.96,0]]},{"s":9.58,"e":11.1,"tok":[["We",9.58,0],["can",9.58,0],["definitely",9.74,0],["help",9.98,0],["with",10.26,0],["rodent",10.44,0],["control",10.72,0]]},{"s":11.1,"e":12.77,"tok":[["and",11.1,0],["removal",11.28,0],["here",11.62,0],["at",11.9,0],["[B].",12.04,1]]},{"s":12.77,"e":13.88,"tok":[["Are",12.77,0],["you",13.06,0],["a",13.2,0],["new",13.32,0],["customer",13.44,0]]},{"s":13.88,"e":16.62,"tok":[["or",13.88,0],["an",14.2,0],["existing",14.34,0],["customer",14.68,0],["with",15.22,0],["[B]?",15.42,1]]},{"s":16.63,"e":17.83,"tok":[["Existing.",16.63,0]]},{"s":17.96,"e":18.8,"tok":[["Thank",17.96,0],["you",18.08,0],["for",18.2,0],["letting",18.32,0],["me",18.46,0],["know",18.64,0]]},{"s":18.8,"e":20.2,"tok":[["you're",18.8,0],["an",18.96,0],["existing",19.08,0],["customer.",19.4,0]]},{"s":20.2,"e":21.92,"tok":[["Just",20.2,0],["to",20.52,0],["confirm,",20.7,0],["you'd",21.24,0],["like",21.56,0],["to",21.64,0],["book",21.8,0]]},{"s":21.92,"e":23.08,"tok":[["a",21.92,0],["rodent",22.06,0],["control",22.34,0],["service",22.7,0]]},{"s":23.08,"e":24.18,"tok":[["to",23.08,0],["have",23.24,0],["a",23.34,0],["technician",23.48,0],["come",23.78,0],["out",24.04,0]]},{"s":24.18,"e":25.98,"tok":[["and",24.18,0],["remove",24.32,0],["a",24.5,0],["mouse",24.68,0],["from",25.18,0],["your",25.48,0],["attic.",25.64,0]]},{"s":25.98,"e":27.26,"tok":[["Is",25.98,0],["that",26.14,0],["correct?",26.32,0]]},{"s":27.26,"e":28.95,"tok":[["Yeah,",27.26,0],["as",27.58,0],["soon",27.62,0],["as",27.74,0],["possible.",27.9,0]]},{"s":28.95,"e":31.76,"tok":[["Great!",28.95,0],["I'll",29.76,0],["get",30.02,0],["that",30.14,0],["started",30.32,0],["for",30.56,0],["you.",30.8,0]]},{"s":31.76,"e":32.86,"tok":[["Could",31.76,0],["you",31.84,0],["please",31.98,0],["provide",32.18,0],["the",32.42,0],["address",32.62,0]]},{"s":32.86,"e":34.93,"tok":[["where",32.86,0],["you",33.08,0],["need",33.22,0],["the",33.38,0],["rodent",33.54,0],["removal",33.7,0],["service?",34.04,0]]},{"s":34.93,"e":36.13,"tok":[["[B]",34.93,1]]},{"s":36.55,"e":38.51,"tok":[["Thank",36.55,0],["you",36.67,0],["for",36.79,0],["providing",36.93,0],["your",37.19,0],["address.",37.41,0]]},{"s":38.51,"e":39.71,"tok":[["I'm",38.51,0],["going",38.69,0],["to",38.79,0],["check",38.97,0],["the",39.15,0],["soonest",39.35,0]]},{"s":39.71,"e":41.29,"tok":[["available",39.71,0],["openings",40.09,0],["for",40.45,0],["rodent",40.71,0],["control",40.99,0]]},{"s":41.29,"e":42.91,"tok":[["service",41.29,0],["at",41.65,0],["your",41.85,0],["address.",42.05,0]]},{"s":42.91,"e":43.67,"tok":[["Please",42.91,0],["hold",43.05,0],["on",43.21,0],["a",43.35,0],["moment",43.49,0]]},{"s":43.67,"e":45.51,"tok":[["while",43.67,0],["I",43.87,0],["look",44.01,0],["up",44.13,0],["the",44.31,0],["schedule.",44.49,0]]},{"s":45.51,"e":46.55,"tok":[["Thank",45.51,0],["you.",45.63,0]]},{"s":46.55,"e":47.79,"tok":[["The",46.55,0],["earliest",46.63,0],["available",46.97,0],["appointment",47.41,0]]},{"s":47.79,"e":49.43,"tok":[["for",47.79,0],["rodent",48.05,0],["control",48.31,0],["is",48.69,0],["tomorrow,",48.89,0]]},{"s":49.43,"e":52.43,"tok":[["Monday,",49.43,0],["November",49.81,0],["9th,",50.13,0],["from",50.65,0],["1",50.77,0],["PM",51.03,0],["to",51.29,0],["5",51.59,0],["PM.",52.01,0]]},{"s":52.43,"e":54.71,"tok":[["There",52.43,0],["is",52.59,0],["no",52.73,0],["service",52.91,0],["fee",53.25,0],["for",53.51,0],["this",53.71,0],["visit.",53.87,0]]},{"s":54.71,"e":56.71,"tok":[["Would",54.71,0],["you",54.81,0],["like",54.93,0],["to",55.09,0],["book",55.23,0],["this",55.33,0],["time",55.59,0],["slot?",55.85,0]]},{"s":56.71,"e":57.45,"tok":[["Yes.",56.71,0]]},{"s":57.45,"e":59.01,"tok":[["We've",57.45,0],["booked",57.81,0],["your",57.93,0],["rodent",58.09,0],["control",58.29,0],["appointment",58.65,0]]},{"s":59.01,"e":62.19,"tok":[["for",59.01,0],["Monday,",59.27,0],["November",59.65,0],["9th,",59.89,0],["from",60.41,0],["1",60.51,0],["PM",60.79,0],["to",61.21,0],["5",61.31,0],["PM.",61.61,0]]},{"s":62.19,"e":63.89,"tok":[["Your",62.19,0],["technician",62.31,0],["will",62.71,0],["call",62.93,0],["or",63.19,0],["text",63.39,0],["you",63.69,0]]},{"s":63.89,"e":65.81,"tok":[["about",63.89,0],["30",64.13,0],["minutes",64.41,0],["before",64.67,0],["they",64.97,0],["arrive.",65.19,0]]},{"s":65.81,"e":66.47,"tok":[["Is",65.81,0],["there",65.89,0],["anything",66.03,0],["else",66.29,0]]},{"s":66.47,"e":68.35,"tok":[["I",66.47,0],["can",66.61,0],["help",66.71,0],["you",66.87,0],["with",66.99,0],["today?",67.15,0]]},{"s":68.55,"e":70.13,"tok":[["Have",68.55,0],["a",68.55,0],["good",68.69,0],["day.",68.81,0],["Thank",69.25,0],["you.",69.37,0]]},{"s":70.13,"e":71.03,"tok":[["Have",70.13,0],["a",70.21,0],["great",70.33,0],["day!",70.45,0]]},{"s":71.03,"e":72.01,"tok":[["If",71.03,0],["you",71.23,0],["need",71.37,0],["anything",71.47,0],["else,",71.79,0]]},{"s":72.01,"e":73.95,"tok":[["[B]",72.01,1],["is",72.65,0],["always",72.77,0],["here",73.03,0],["to",73.21,0],["help.",73.33,0]]},{"s":73.95,"e":75.15,"tok":[["Goodbye!",73.95,0]]}],"lvl":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.002,0.027,0.117,0.26,0.385,0.446,0.471,0.491,0.506,0.514,0.521,0.547,0.571,0.579,0.57,0.569,0.584,0.603,0.614,0.617,0.617,0.615,0.607,0.588,0.552,0.508,0.462,0.422,0.386,0.355,0.328,0.304,0.284,0.266,0.25,0.236,0.224,0.214,0.205,0.197,0.19,0.184,0.178,0.171,0.16,0.147,0.143,0.167,0.227,0.309,0.374,0.403,0.413,0.429,0.452,0.464,0.447,0.42,0.413,0.453,0.53,0.613,0.674,0.707,0.722,0.725,0.72,0.706,0.677,0.636,0.597,0.578,0.577,0.583,0.584,0.581,0.576,0.571,0.567,0.562,0.556,0.548,0.544,0.545,0.54,0.518,0.481,0.456,0.454,0.474,0.5,0.521,0.544,0.574,0.619,0.667,0.705,0.721,0.717,0.69,0.639,0.565,0.481,0.399,0.329,0.269,0.219,0.178,0.143,0.115,0.093,0.074,0.059,0.047,0.038,0.043,0.082,0.19,0.342,0.474,0.539,0.557,0.555,0.553,0.568,0.606,0.66,0.705,0.729,0.73,0.718,0.701,0.677,0.638,0.58,0.505,0.437,0.406,0.435,0.514,0.606,0.679,0.726,0.754,0.773,0.783,0.784,0.774,0.752,0.713,0.654,0.578,0.493,0.412,0.34,0.278,0.227,0.184,0.149,0.12,0.096,0.077,0.068,0.078,0.123,0.208,0.318,0.42,0.502,0.572,0.639,0.705,0.767,0.819,0.851,0.863,0.857,0.841,0.821,0.798,0.774,0.755,0.741,0.733,0.725,0.713,0.7,0.695,0.707,0.729,0.75,0.765,0.778,0.79,0.798,0.794,0.769,0.717,0.638,0.547,0.457,0.379,0.312,0.255,0.207,0.172,0.155,0.16,0.189,0.234,0.289,0.35,0.408,0.446,0.462,0.473,0.491,0.51,0.51,0.485,0.437,0.376,0.313,0.255,0.214,0.197,0.212,0.257,0.308,0.341,0.343,0.318,0.278,0.242,0.225,0.23,0.256,0.289,0.317,0.339,0.357,0.371,0.38,0.377,0.357,0.322,0.285,0.26,0.246,0.231,0.204,0.17,0.137,0.111,0.089,0.071,0.057,0.045,0.036,0.029,0.023,0.024,0.04,0.088,0.157,0.222,0.263,0.305,0.36,0.432,0.513,0.594,0.645,0.649,0.61,0.565,0.533,0.516,0.503,0.488,0.477,0.483,0.506,0.53,0.529,0.505,0.482,0.481,0.486,0.473,0.444,0.436,0.482,0.568,0.654,0.707,0.725,0.718,0.695,0.66,0.619,0.58,0.55,0.531,0.517,0.503,0.486,0.476,0.486,0.516,0.551,0.572,0.575,0.565,0.55,0.535,0.521,0.51,0.502,0.498,0.502,0.51,0.512,0.501,0.481,0.464,0.456,0.454,0.444,0.42,0.39,0.377,0.4,0.456,0.529,0.6,0.661,0.707,0.73,0.721,0.68,0.623,0.564,0.512,0.466,0.425,0.389,0.358,0.33,0.306,0.285,0.267,0.251,0.237,0.225,0.215,0.205,0.197,0.188,0.176,0.157,0.133,0.108,0.087,0.073,0.076,0.112,0.199,0.322,0.435,0.504,0.537,0.558,0.581,0.603,0.616,0.62,0.62,0.618,0.614,0.599,0.573,0.553,0.559,0.592,0.623,0.623,0.591,0.548,0.519,0.508,0.512,0.524,0.544,0.567,0.588,0.6,0.603,0.601,0.597,0.596,0.605,0.624,0.646,0.662,0.666,0.657,0.634,0.592,0.543,0.513,0.526,0.569,0.602,0.597,0.564,0.532,0.519,0.522,0.524,0.515,0.502,0.507,0.543,0.596,0.63,0.62,0.577,0.527,0.493,0.483,0.494,0.52,0.548,0.567,0.57,0.566,0.561,0.557,0.541,0.506,0.46,0.415,0.378,0.348,0.321,0.299,0.279,0.261,0.246,0.233,0.221,0.211,0.203,0.195,0.188,0.182,0.177,0.172,0.168,0.162,0.15,0.133,0.111,0.09,0.072,0.058,0.046,0.037,0.029,0.023,0.018,0.015,0.012,0.009,0.014,0.041,0.127,0.261,0.377,0.421,0.417,0.407,0.42,0.47,0.54,0.595,0.609,0.576,0.511,0.437,0.389,0.392,0.456,0.542,0.611,0.638,0.623,0.573,0.501,0.422,0.348,0.286,0.233,0.189,0.153,0.123,0.099,0.079,0.063,0.051,0.04,0.032,0.025,0.021,0.026,0.057,0.142,0.27,0.383,0.445,0.472,0.492,0.505,0.513,0.525,0.553,0.594,0.634,0.661,0.671,0.67,0.661,0.652,0.644,0.637,0.633,0.633,0.638,0.646,0.652,0.651,0.643,0.634,0.627,0.622,0.617,0.611,0.6,0.581,0.549,0.516,0.499,0.506,0.517,0.508,0.477,0.443,0.426,0.426,0.431,0.428,0.412,0.399,0.406,0.439,0.473,0.477,0.442,0.392,0.357,0.349,0.36,0.376,0.388,0.395,0.398,0.394,0.385,0.37,0.347,0.313,0.268,0.222,0.18,0.145,0.117,0.096,0.092,0.118,0.188,0.288,0.374,0.421,0.449,0.484,0.525,0.55,0.559,0.563,0.571,0.568,0.539,0.495,0.467,0.481,0.523,0.563,0.581,0.582,0.572,0.555,0.535,0.511,0.482,0.444,0.392,0.341,0.314,0.332,0.39,0.465,0.534,0.597,0.659,0.706,0.72,0.701,0.672,0.656,0.654,0.661,0.673,0.683,0.686,0.682,0.683,0.688,0.687,0.681,0.687,0.721,0.767,0.804,0.817,0.81,0.789,0.756,0.714,0.67,0.631,0.604,0.582,0.558,0.528,0.507,0.512,0.543,0.573,0.577,0.551,0.522,0.521,0.551,0.589,0.609,0.608,0.601,0.594,0.581,0.553,0.515,0.489,0.488,0.508,0.535,0.562,0.581,0.588,0.581,0.565,0.553,0.553,0.56,0.56,0.55,0.538,0.53,0.521,0.507,0.49,0.474,0.462,0.45,0.434,0.415,0.401,0.399,0.418,0.457,0.512,0.564,0.594,0.597,0.584,0.568,0.555,0.544,0.536,0.53,0.526,0.521,0.518,0.516,0.517,0.519,0.527,0.543,0.554,0.537,0.485,0.413,0.341,0.279,0.228,0.185,0.149,0.12,0.096,0.078,0.077,0.1,0.161,0.234,0.287,0.299,0.286,0.262,0.238,0.225,0.233,0.26,0.3,0.345,0.388,0.418,0.437,0.458,0.498,0.547,0.584,0.591,0.575,0.544,0.503,0.449,0.389,0.344,0.328,0.341,0.358,0.377,0.405,0.464,0.53,0.566,0.557,0.513,0.47,0.454,0.486,0.55,0.613,0.646,0.643,0.609,0.552,0.478,0.402,0.331,0.271,0.221,0.179,0.144,0.116,0.093,0.075,0.06,0.048,0.046,0.069,0.141,0.273,0.435,0.573,0.667,0.72,0.74,0.739,0.726,0.705,0.672,0.617,0.543,0.47,0.434,0.456,0.526,0.606,0.668,0.703,0.715,0.701,0.655,0.589,0.537,0.529,0.56,0.592,0.588,0.539,0.471,0.412,0.375,0.356,0.353,0.366,0.395,0.425,0.439,0.426,0.387,0.332,0.275,0.224,0.182,0.147,0.118,0.095,0.076,0.061,0.048,0.039,0.031,0.024,0.019,0.015,0.012,0.01,0.012,0.031,0.107,0.277,0.498,0.677,0.778,0.818,0.823,0.805,0.766,0.702,0.617,0.525,0.438,0.363,0.298,0.243,0.197,0.16,0.129,0.103,0.083,0.066,0.069,0.11,0.217,0.36,0.481,0.549,0.588,0.612,0.626,0.641,0.672,0.702,0.707,0.67,0.605,0.553,0.547,0.601,0.673,0.726,0.742,0.729,0.693,0.633,0.56,0.498,0.47,0.473,0.485,0.488,0.477,0.457,0.433,0.407,0.376,0.339,0.295,0.247,0.202,0.164,0.132,0.106,0.085,0.068,0.054,0.043,0.035,0.027,0.022,0.017,0.014,0.011,0.009,0.007,0.005,0.007,0.019,0.066,0.163,0.284,0.384,0.457,0.511,0.536,0.536,0.531,0.55,0.589,0.62,0.617,0.591,0.569,0.576,0.612,0.662,0.717,0.767,0.801,0.811,0.803,0.79,0.784,0.793,0.814,0.834,0.841,0.831,0.813,0.799,0.786,0.762,0.717,0.658,0.606,0.583,0.6,0.635,0.662,0.668,0.661,0.652,0.644,0.637,0.629,0.618,0.607,0.6,0.597,0.597,0.61,0.646,0.696,0.739,0.756,0.748,0.722,0.688,0.655,0.632,0.621,0.616,0.613,0.609,0.599,0.578,0.55,0.523,0.496,0.469,0.448,0.445,0.466,0.494,0.511,0.512,0.509,0.512,0.512,0.495,0.453,0.392,0.327,0.267,0.218,0.176,0.142,0.115,0.092,0.074,0.059,0.047,0.038,0.034,0.037,0.048,0.064,0.082,0.097,0.108,0.116,0.122,0.126,0.129,0.132,0.133,0.135,0.135,0.136,0.137,0.137,0.137,0.137,0.137,0.137,0.137,0.138,0.138,0.138,0.138,0.138,0.137,0.133,0.122,0.105,0.087,0.069,0.055,0.044,0.035,0.028,0.022,0.018,0.014,0.011,0.009,0.007,0.005,0.004,0.003,0.003,0.008,0.034,0.113,0.228,0.325,0.373,0.397,0.411,0.419,0.426,0.444,0.461,0.471,0.471,0.484,0.517,0.57,0.624,0.662,0.674,0.669,0.659,0.651,0.645,0.638,0.632,0.634,0.65,0.673,0.686,0.68,0.664,0.661,0.678,0.704,0.722,0.72,0.695,0.644,0.569,0.484,0.403,0.332,0.272,0.221,0.179,0.145,0.117,0.094,0.075,0.06,0.048,0.038,0.031,0.027,0.025,0.025,0.025,0.026,0.036,0.075,0.166,0.294,0.409,0.485,0.535,0.58,0.618,0.639,0.64,0.628,0.612,0.595,0.577,0.562,0.559,0.571,0.582,0.568,0.532,0.503,0.503,0.518,0.519,0.5,0.481,0.485,0.514,0.554,0.587,0.603,0.599,0.581,0.562,0.561,0.579,0.604,0.626,0.647,0.673,0.696,0.708,0.703,0.688,0.672,0.667,0.673,0.685,0.701,0.725,0.756,0.774,0.771,0.753,0.735,0.722,0.709,0.691,0.669,0.644,0.608,0.571,0.546,0.553,0.576,0.603,0.631,0.675,0.727,0.767,0.782,0.775,0.755,0.721,0.677,0.632,0.598,0.576,0.558,0.537,0.525,0.537,0.575,0.614,0.628,0.61,0.581,0.571,0.595,0.632,0.658,0.663,0.659,0.646,0.627,0.61,0.618,0.647,0.672,0.669,0.641,0.618,0.623,0.651,0.678,0.692,0.698,0.71,0.725,0.73,0.718,0.689,0.657,0.632,0.617,0.603,0.583,0.553,0.511,0.457,0.393,0.327,0.268,0.218,0.177,0.143,0.115,0.092,0.074,0.06,0.06,0.089,0.169,0.296,0.423,0.5,0.525,0.525,0.533,0.563,0.602,0.634,0.656,0.671,0.678,0.677,0.671,0.664,0.659,0.656,0.653,0.648,0.642,0.633,0.618,0.597,0.578,0.573,0.587,0.609,0.631,0.648,0.661,0.666,0.664,0.659,0.652,0.637,0.618,0.609,0.618,0.627,0.608,0.56,0.511,0.486,0.476,0.46,0.43,0.404,0.404,0.44,0.491,0.528,0.534,0.514,0.488,0.473,0.473,0.482,0.489,0.488,0.479,0.463,0.435,0.393,0.339,0.282,0.229,0.186,0.15,0.121,0.097,0.078,0.062,0.05,0.044,0.054,0.1,0.2,0.337,0.463,0.541,0.566,0.55,0.525,0.532,0.58,0.64,0.669,0.651,0.588,0.504,0.42,0.347,0.284,0.232,0.188,0.152,0.122,0.098,0.079,0.063,0.05,0.04,0.032,0.025,0.02,0.017,0.023,0.057,0.154,0.301,0.447,0.549,0.62,0.67,0.7,0.71,0.704,0.694,0.683,0.671,0.651,0.621,0.596,0.592,0.609,0.633,0.654,0.673,0.688,0.694,0.691,0.685,0.687,0.701,0.722,0.733,0.716,0.674,0.63,0.611,0.617,0.627,0.622,0.606,0.594,0.592,0.59,0.571,0.535,0.5,0.496,0.523,0.558,0.589,0.625,0.68,0.738,0.774,0.781,0.767,0.741,0.706,0.663,0.619,0.583,0.561,0.548,0.535,0.511,0.487,0.482,0.513,0.565,0.613,0.638,0.64,0.62,0.584,0.54,0.504,0.487,0.494,0.521,0.557,0.59,0.613,0.626,0.633,0.638,0.641,0.64,0.634,0.626,0.621,0.62,0.624,0.627,0.625,0.622,0.625,0.638,0.652,0.657,0.649,0.635,0.624,0.617,0.608,0.597,0.591,0.605,0.625,0.631,0.619,0.598,0.583,0.575,0.569,0.564,0.563,0.567,0.574,0.577,0.573,0.56,0.541,0.512,0.469,0.411,0.354,0.32,0.326,0.367,0.425,0.475,0.507,0.528,0.55,0.579,0.607,0.62,0.611,0.581,0.533,0.481,0.441,0.429,0.443,0.472,0.502,0.521,0.526,0.518,0.503,0.484,0.468,0.461,0.471,0.477,0.46,0.432,0.427,0.477,0.558,0.632,0.668,0.662,0.619,0.553,0.484,0.432,0.406,0.408,0.429,0.458,0.484,0.5,0.505,0.5,0.492,0.485,0.475,0.454,0.418,0.387,0.391,0.45,0.536,0.615,0.663,0.686,0.687,0.67,0.643,0.624,0.623,0.634,0.642,0.635,0.61,0.584,0.578,0.606,0.651,0.684,0.692,0.682,0.671,0.655,0.627,0.58,0.526,0.48,0.461,0.468,0.486,0.49,0.466,0.43,0.413,0.434,0.475,0.514,0.538,0.55,0.543,0.51,0.457,0.414,0.406,0.447,0.504,0.534,0.527,0.511,0.522,0.553,0.583,0.594,0.578,0.537,0.473,0.4,0.33,0.27,0.22,0.178,0.144,0.116,0.093,0.074,0.072,0.1,0.182,0.296,0.396,0.451,0.493,0.544,0.604,0.658,0.701,0.721,0.713,0.685,0.659,0.647,0.647,0.654,0.67,0.681,0.664,0.612,0.557,0.534,0.549,0.571,0.569,0.539,0.497,0.466,0.458,0.486,0.549,0.63,0.699,0.737,0.742,0.727,0.708,0.699,0.703,0.708,0.71,0.694,0.655,0.585,0.501,0.417,0.344,0.282,0.23,0.187,0.151,0.122,0.098,0.078,0.063,0.05,0.04,0.033,0.037,0.063,0.138,0.272,0.43,0.559,0.631,0.643,0.604,0.532,0.449,0.372,0.306,0.25,0.203,0.164,0.132,0.106,0.085,0.068,0.055,0.044,0.035,0.028,0.022,0.017,0.014,0.017,0.039,0.113,0.251,0.399,0.483,0.51,0.533,0.601,0.681,0.727,0.719,0.694,0.683,0.696,0.718,0.741,0.772,0.812,0.845,0.861,0.856,0.836,0.802,0.763,0.724,0.696,0.676,0.657,0.64,0.637,0.658,0.693,0.72,0.718,0.688,0.645,0.618,0.614,0.62,0.617,0.607,0.598,0.595,0.593,0.578,0.543,0.497,0.463,0.462,0.49,0.533,0.583,0.635,0.68,0.705,0.71,0.706,0.701,0.696,0.687,0.676,0.666,0.656,0.647,0.64,0.643,0.651,0.654,0.65,0.646,0.649,0.653,0.655,0.66,0.675,0.697,0.715,0.718,0.703,0.675,0.635,0.584,0.524,0.47,0.442,0.451,0.487,0.532,0.572,0.607,0.641,0.67,0.687,0.685,0.667,0.634,0.586,0.533,0.488,0.465,0.466,0.485,0.507,0.521,0.522,0.511,0.494,0.473,0.455,0.448,0.454,0.457,0.439,0.412,0.412,0.469,0.558,0.641,0.683,0.679,0.636,0.569,0.499,0.446,0.418,0.426,0.461,0.507,0.544,0.564,0.567,0.559,0.546,0.528,0.5,0.457,0.405,0.376,0.398,0.478,0.583,0.666,0.706,0.708,0.7,0.7,0.71,0.716,0.709,0.696,0.687,0.679,0.665,0.646,0.625,0.611,0.608,0.62,0.642,0.662,0.662,0.635,0.591,0.559,0.571,0.628,0.703,0.763,0.789,0.789,0.779,0.779,0.793,0.808,0.81,0.792,0.76,0.733,0.727,0.745,0.761,0.753,0.707,0.637,0.564,0.511,0.489,0.502,0.543,0.59,0.627,0.655,0.687,0.733,0.777,0.798,0.783,0.735,0.681,0.658,0.684,0.728,0.758,0.762,0.753,0.739,0.726,0.716,0.71,0.707,0.7,0.683,0.652,0.603,0.549,0.505,0.485,0.472,0.46,0.455,0.484,0.542,0.601,0.639,0.662,0.682,0.697,0.704,0.7,0.695,0.7,0.724,0.754,0.774,0.774,0.757,0.727,0.686,0.636,0.576,0.509,0.435,0.363,0.298,0.26,0.264,0.323,0.408,0.477,0.515,0.546,0.593,0.641,0.673,0.685,0.687,0.685,0.669,0.639,0.602,0.581,0.577,0.587,0.601,0.613,0.61,0.591,0.569,0.566,0.572,0.571,0.557,0.544,0.541,0.55,0.569,0.594,0.608,0.6,0.57,0.545,0.538,0.558,0.594,0.634,0.667,0.69,0.708,0.721,0.727,0.735,0.751,0.775,0.796,0.806,0.803,0.785,0.748,0.688,0.606,0.516,0.43,0.356,0.292,0.238,0.193,0.156,0.126,0.101,0.081,0.065,0.052,0.041,0.038,0.055,0.115,0.232,0.375,0.48,0.516,0.491,0.43,0.363,0.318,0.315,0.362,0.452,0.556,0.637,0.682,0.696,0.697,0.689,0.672,0.653,0.65,0.667,0.684,0.69,0.691,0.701,0.717,0.725,0.716,0.689,0.646,0.586,0.511,0.443,0.405,0.412,0.448,0.485,0.494,0.466,0.418,0.379,0.372,0.387,0.394,0.373,0.326,0.271,0.221,0.179,0.144,0.116,0.093,0.075,0.06,0.048,0.038,0.031,0.031,0.045,0.091,0.177,0.291,0.395,0.464,0.5,0.521,0.547,0.591,0.634,0.655,0.646,0.628,0.626,0.64,0.655,0.653,0.63,0.589,0.534,0.468,0.397,0.329,0.27,0.223,0.187,0.16,0.138,0.118,0.105,0.114,0.167,0.277,0.401,0.489,0.533,0.567,0.608,0.651,0.682,0.701,0.711,0.718,0.722,0.722,0.716,0.7,0.674,0.64,0.614,0.601,0.607,0.627,0.651,0.667,0.663,0.633,0.581,0.516,0.457,0.411,0.375,0.346,0.32,0.297,0.277,0.26,0.245,0.232,0.221,0.211,0.201,0.199,0.216,0.264,0.332,0.395,0.429,0.444,0.455,0.468,0.479,0.496,0.537,0.6,0.659,0.695,0.705,0.696,0.673,0.641,0.613,0.603,0.613,0.633,0.649,0.654,0.651,0.65,0.653,0.656,0.646,0.614,0.561,0.49,0.413,0.341,0.279,0.227,0.184,0.149,0.12,0.096,0.079,0.079,0.116,0.211,0.341,0.467,0.557,0.629,0.676,0.689,0.665,0.614,0.547,0.471,0.396,0.327,0.267,0.218,0.176,0.142,0.115,0.092,0.074,0.059,0.047,0.037,0.03,0.024,0.019,0.015,0.012,0.009,0.007,0.006,0.005,0.004,0.003,0.002,0.002,0.001,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]}}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 960
 * @framerIntrinsicHeight 540
 */
export default function PestControlCall(props: Props) {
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

addPropertyControls(PestControlCall, {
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

