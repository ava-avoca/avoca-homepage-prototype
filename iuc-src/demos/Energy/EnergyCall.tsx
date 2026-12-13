// energy · real AI call (bleeped). Standalone: paste into Framer as EnergyCall and upload EnergyCall.mp3 in the Audio control.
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

const CALLS: Record<string, CallData> = {"1":{"name":"EnergyCall","tag":"Heating Oil Delivery Call","cols":["Customer","Issue","Fee","Appointment"],"lead":0.6,"end":65.46,"total":69.66,"fps":30,"nodes":[12.6,18.2,35.6,40.9,57.2],"ev":[[2.8,0,"proc","Matching caller ID"],[4.3,0,"soft","Caller ID match"],[10.6,1,"soft","Delivery status"],[11.6,0,"proc","Finding account"],[12.6,0,"done","Existing customer"],[13.9,3,"proc","Checking deliveries"],[16.9,3,"val","None scheduled"],[20.7,1,"val","New oil delivery"],[35.6,1,"val","Full tank fill"],[36.3,2,"proc","Pricing fill"],[39.2,1,"done","250-gal oil fill"],[40.9,2,"val","$1,579.49"],[45.4,2,"done","$1,579.49 incl. tax"],[49.9,3,"soft","Within 72 hours"],[54.2,3,"proc","Scheduling"],[57.2,3,"done","Booked · within 72 hrs"]],"spk":[[0.6,3.65,"AI"],[4.1,4.48,"C"],[4.93,6.23,"AI"],[6.68,11.12,"C"],[11.57,13.33,"AI"],[13.83,15.85,"AI"],[16.3,20.06,"AI"],[20.51,20.91,"C"],[21.36,26.04,"AI"],[26.49,28.25,"C"],[28.7,34.92,"AI"],[35.37,35.77,"C"],[36.22,37.78,"AI"],[38.28,52.78,"AI"],[53.23,53.63,"C"],[54.08,55.56,"AI"],[56.06,59.08,"AI"],[59.43,61.13,"AI"],[61.58,62.74,"C"],[63.19,65.46,"AI"]],"caps":[{"s":0.6,"e":2.72,"tok":[["Thanks",0.6,0],["for",0.9,0],["calling",1.06,0],["[B].",1.33,1],["This",1.82,0],["is",1.92,0],["Jennifer.",2.1,0]]},{"s":2.72,"e":4.18,"tok":[["Am",2.72,0],["I",2.78,0],["speaking",2.94,0],["with",3.18,0],["[B]?",3.32,1]]},{"s":4.18,"e":5.08,"tok":[["Yes.",4.18,0]]},{"s":5.08,"e":6.88,"tok":[["What",5.08,0],["can",5.14,0],["I",5.26,0],["help",5.38,0],["you",5.54,0],["with",5.68,0],["today?",5.82,0]]},{"s":6.88,"e":11.66,"tok":[["Can",6.88,0],["you",7.14,0],["see",7.52,0],["when",8.14,0],["I",9.32,0],["have",9.52,0],["an",9.92,0],["oil",10.2,0],["delivery?",10.46,0]]},{"s":11.7,"e":13.84,"tok":[["I",11.7,0],["have",11.78,0],["the",11.96,0],["account",12.1,0],["under",12.38,0],["[B].",12.64,1]]},{"s":13.84,"e":16.36,"tok":[["Let",13.84,0],["me",14.0,0],["check",14.12,0],["your",14.32,0],["scheduled",14.54,0],["oil",14.86,0],["delivery.",15.18,0]]},{"s":16.36,"e":18.82,"tok":[["There's",16.36,0],["no",16.66,0],["oil",16.86,0],["delivery",17.26,0],["currently",17.64,0],["scheduled.",18.06,0]]},{"s":18.82,"e":20.66,"tok":[["Would",18.82,0],["you",18.92,0],["like",19.02,0],["me",19.16,0],["to",19.3,0],["set",19.44,0],["one",19.58,0],["up?",19.76,0]]},{"s":20.66,"e":21.46,"tok":[["Yes.",20.66,0]]},{"s":21.46,"e":22.52,"tok":[["The",21.46,0],["tank",21.56,0],["has",21.7,0],["room,",21.92,0],["and",22.16,0],["the",22.38,0]]},{"s":22.52,"e":24.68,"tok":[["minimum",22.52,0],["delivery",22.74,0],["is",23.2,0],["100",23.4,0],["gallons.",23.86,0]]},{"s":24.68,"e":26.6,"tok":[["How",24.68,0],["many",24.86,0],["gallons",25.06,0],["would",25.36,0],["you",25.54,0],["like?",25.68,0]]},{"s":26.6,"e":28.7,"tok":[["Oh",26.6,0],["my",26.84,0],["gosh,",27.06,0],["I",27.58,0],["don't",27.74,0],["know.",27.86,0]]},{"s":28.7,"e":30.36,"tok":[["You",28.7,0],["can",28.92,0],["choose",29.28,0],["a",29.46,0],["specific",29.68,0],["amount,",30.04,0]]},{"s":30.36,"e":31.74,"tok":[["or",30.36,0],["I",30.64,0],["can",30.76,0],["price",30.94,0],["a",31.12,0],["full",31.32,0],["fill",31.52,0]]},{"s":31.74,"e":33.46,"tok":[["based",31.74,0],["on",32.0,0],["the",32.22,0],["tank",32.36,0],["information.",32.52,0]]},{"s":33.46,"e":35.56,"tok":[["Would",33.46,0],["you",33.54,0],["like",33.66,0],["me",33.78,0],["to",33.9,0],["price",34.04,0],["a",34.18,0],["full",34.36,0],["fill?",34.5,0]]},{"s":35.56,"e":36.34,"tok":[["Yes.",35.56,0]]},{"s":36.34,"e":38.42,"tok":[["Let",36.34,0],["me",36.44,0],["price",36.56,0],["a",36.82,0],["full",36.98,0],["fill",37.16,0],["for",37.34,0],["you.",37.54,0]]},{"s":38.42,"e":40.28,"tok":[["A",38.42,0],["full",38.48,0],["fill",38.7,0],["is",38.94,0],["250",39.16,0],["gallons,",39.8,0]]},{"s":40.28,"e":46.02,"tok":[["totaling",40.28,0],["$1,579.49,",40.76,0],["including",44.2,0],["tax",44.64,0],["and",45.0,0],["fees.",45.3,0]]},{"s":46.02,"e":47.14,"tok":[["The",46.02,0],["final",46.16,0],["bill",46.4,0],["is",46.6,0],["adjusted",46.76,0]]},{"s":47.14,"e":48.48,"tok":[["to",47.14,0],["the",47.32,0],["gallons",47.46,0],["actually",47.7,0],["delivered,",48.1,0]]},{"s":48.48,"e":51.24,"tok":[["and",48.48,0],["it",48.98,0],["will",49.1,0],["arrive",49.24,0],["within",49.5,0],["72",49.8,0],["hours.",50.3,0]]},{"s":51.24,"e":53.23,"tok":[["Shall",51.24,0],["I",51.36,0],["schedule",51.52,0],["that",51.78,0],["on",51.98,0],["your",52.12,0],["account?",52.26,0]]},{"s":53.23,"e":54.16,"tok":[["Yes.",53.23,0]]},{"s":54.16,"e":56.14,"tok":[["Let",54.16,0],["me",54.26,0],["get",54.36,0],["that",54.5,0],["delivery",54.68,0],["scheduled.",55.0,0]]},{"s":56.14,"e":57.44,"tok":[["Your",56.14,0],["oil",56.28,0],["delivery",56.5,0],["is",56.9,0],["scheduled",57.18,0]]},{"s":57.44,"e":59.54,"tok":[["for",57.44,0],["up",57.68,0],["to",57.78,0],["250",57.96,0],["gallons.",58.6,0]]},{"s":59.54,"e":61.66,"tok":[["Is",59.54,0],["there",59.6,0],["anything",59.78,0],["else",60.06,0],["I",60.24,0],["can",60.38,0],["help",60.5,0],["you",60.66,0],["with?",60.8,0]]},{"s":61.66,"e":63.28,"tok":[["That's",61.66,0],["it.",61.96,0],["Thank",62.22,0],["you.",62.32,0]]},{"s":63.28,"e":66.2,"tok":[["Thank",63.28,0],["you",63.4,0],["for",63.54,0],["calling",63.64,0],["[B],",63.84,1],["have",64.41,0],["a",64.7,0],["great",64.84,0],["day!",65.0,0]]}],"lvl":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.002,0.028,0.137,0.324,0.501,0.598,0.625,0.601,0.56,0.538,0.554,0.594,0.642,0.701,0.774,0.846,0.895,0.921,0.93,0.929,0.918,0.894,0.856,0.809,0.76,0.713,0.67,0.631,0.596,0.562,0.523,0.473,0.412,0.374,0.388,0.464,0.548,0.594,0.592,0.573,0.556,0.543,0.544,0.579,0.658,0.743,0.802,0.824,0.817,0.791,0.753,0.724,0.707,0.695,0.675,0.634,0.575,0.499,0.42,0.347,0.305,0.311,0.384,0.5,0.626,0.723,0.778,0.786,0.751,0.702,0.673,0.681,0.703,0.719,0.726,0.742,0.769,0.802,0.832,0.849,0.846,0.818,0.775,0.727,0.683,0.642,0.606,0.573,0.541,0.504,0.456,0.394,0.329,0.27,0.22,0.178,0.144,0.116,0.093,0.074,0.059,0.047,0.038,0.03,0.026,0.033,0.067,0.156,0.306,0.474,0.599,0.655,0.644,0.585,0.504,0.421,0.348,0.285,0.232,0.189,0.152,0.123,0.099,0.079,0.063,0.05,0.04,0.032,0.025,0.02,0.023,0.048,0.135,0.289,0.443,0.535,0.583,0.633,0.7,0.772,0.828,0.867,0.893,0.915,0.93,0.933,0.925,0.911,0.909,0.917,0.927,0.931,0.926,0.905,0.858,0.785,0.703,0.638,0.61,0.617,0.65,0.684,0.702,0.699,0.675,0.633,0.57,0.493,0.414,0.342,0.28,0.228,0.185,0.149,0.12,0.097,0.077,0.062,0.049,0.039,0.031,0.025,0.023,0.028,0.041,0.067,0.114,0.202,0.326,0.457,0.557,0.625,0.667,0.693,0.707,0.713,0.713,0.71,0.704,0.699,0.697,0.701,0.711,0.728,0.743,0.745,0.721,0.666,0.586,0.498,0.425,0.387,0.396,0.439,0.496,0.546,0.58,0.601,0.612,0.617,0.621,0.623,0.623,0.619,0.611,0.602,0.589,0.562,0.515,0.448,0.376,0.309,0.253,0.205,0.167,0.137,0.114,0.096,0.08,0.065,0.052,0.041,0.033,0.026,0.021,0.016,0.013,0.01,0.012,0.026,0.07,0.149,0.249,0.351,0.456,0.555,0.637,0.694,0.728,0.746,0.752,0.755,0.761,0.767,0.77,0.764,0.749,0.727,0.706,0.699,0.709,0.728,0.745,0.751,0.749,0.74,0.723,0.694,0.654,0.614,0.585,0.567,0.546,0.516,0.484,0.469,0.481,0.513,0.548,0.575,0.591,0.601,0.606,0.605,0.595,0.569,0.533,0.501,0.494,0.509,0.535,0.561,0.581,0.589,0.582,0.566,0.553,0.545,0.542,0.537,0.53,0.514,0.482,0.43,0.367,0.303,0.247,0.201,0.163,0.131,0.105,0.085,0.068,0.054,0.043,0.034,0.027,0.022,0.017,0.016,0.022,0.052,0.129,0.257,0.402,0.533,0.647,0.74,0.794,0.811,0.808,0.813,0.825,0.835,0.825,0.795,0.755,0.727,0.727,0.751,0.778,0.788,0.777,0.759,0.755,0.77,0.794,0.814,0.826,0.824,0.804,0.767,0.722,0.677,0.638,0.602,0.569,0.54,0.514,0.491,0.471,0.453,0.437,0.423,0.41,0.399,0.389,0.381,0.372,0.358,0.334,0.296,0.25,0.205,0.166,0.134,0.107,0.086,0.069,0.055,0.044,0.035,0.028,0.022,0.018,0.014,0.011,0.018,0.054,0.172,0.364,0.562,0.702,0.781,0.813,0.819,0.824,0.843,0.868,0.878,0.865,0.836,0.815,0.813,0.814,0.795,0.747,0.695,0.678,0.719,0.787,0.839,0.857,0.857,0.856,0.861,0.864,0.857,0.841,0.826,0.823,0.838,0.861,0.879,0.89,0.89,0.88,0.858,0.828,0.803,0.784,0.771,0.758,0.735,0.699,0.653,0.616,0.593,0.582,0.573,0.563,0.553,0.54,0.516,0.475,0.415,0.348,0.286,0.233,0.189,0.153,0.123,0.099,0.079,0.063,0.051,0.04,0.032,0.026,0.02,0.016,0.023,0.059,0.171,0.344,0.503,0.585,0.616,0.645,0.703,0.776,0.841,0.884,0.91,0.926,0.935,0.937,0.933,0.921,0.907,0.902,0.911,0.93,0.95,0.964,0.974,0.978,0.977,0.97,0.961,0.955,0.954,0.954,0.954,0.951,0.943,0.932,0.926,0.928,0.931,0.925,0.904,0.864,0.815,0.775,0.761,0.774,0.8,0.82,0.823,0.811,0.792,0.775,0.753,0.715,0.653,0.576,0.522,0.52,0.583,0.669,0.733,0.75,0.734,0.705,0.679,0.659,0.639,0.61,0.567,0.51,0.445,0.376,0.329,0.325,0.382,0.471,0.553,0.611,0.664,0.727,0.793,0.849,0.887,0.901,0.893,0.871,0.856,0.853,0.857,0.857,0.847,0.818,0.775,0.742,0.747,0.778,0.805,0.808,0.799,0.795,0.802,0.816,0.83,0.841,0.846,0.842,0.819,0.769,0.692,0.601,0.509,0.426,0.352,0.289,0.236,0.191,0.155,0.125,0.1,0.08,0.064,0.051,0.041,0.032,0.026,0.021,0.02,0.032,0.074,0.164,0.298,0.438,0.544,0.599,0.599,0.555,0.485,0.408,0.336,0.275,0.224,0.182,0.147,0.118,0.095,0.076,0.061,0.048,0.039,0.031,0.024,0.025,0.042,0.097,0.187,0.282,0.36,0.453,0.566,0.673,0.743,0.784,0.817,0.849,0.87,0.872,0.858,0.844,0.847,0.872,0.906,0.934,0.949,0.954,0.951,0.943,0.928,0.908,0.885,0.868,0.86,0.86,0.863,0.867,0.872,0.88,0.889,0.898,0.905,0.911,0.915,0.918,0.919,0.918,0.914,0.908,0.902,0.896,0.893,0.893,0.89,0.881,0.87,0.863,0.863,0.865,0.864,0.854,0.834,0.801,0.763,0.734,0.724,0.736,0.762,0.787,0.804,0.807,0.801,0.795,0.799,0.811,0.823,0.827,0.823,0.81,0.785,0.756,0.74,0.754,0.793,0.833,0.858,0.867,0.863,0.849,0.825,0.791,0.75,0.707,0.661,0.605,0.535,0.457,0.381,0.313,0.256,0.208,0.17,0.144,0.135,0.153,0.216,0.338,0.497,0.647,0.754,0.823,0.865,0.886,0.893,0.896,0.908,0.929,0.948,0.959,0.962,0.959,0.955,0.948,0.934,0.912,0.883,0.861,0.851,0.846,0.84,0.837,0.844,0.86,0.879,0.896,0.906,0.907,0.896,0.869,0.82,0.744,0.653,0.559,0.472,0.393,0.324,0.265,0.215,0.175,0.141,0.113,0.091,0.073,0.058,0.046,0.037,0.029,0.023,0.019,0.015,0.013,0.016,0.03,0.063,0.113,0.166,0.212,0.249,0.277,0.292,0.292,0.275,0.247,0.215,0.182,0.15,0.124,0.112,0.122,0.158,0.207,0.251,0.281,0.304,0.327,0.35,0.363,0.356,0.327,0.289,0.268,0.284,0.331,0.39,0.443,0.485,0.525,0.557,0.578,0.585,0.585,0.584,0.584,0.584,0.583,0.58,0.569,0.542,0.494,0.429,0.358,0.294,0.24,0.195,0.158,0.127,0.102,0.082,0.065,0.052,0.042,0.033,0.026,0.021,0.017,0.017,0.031,0.084,0.195,0.322,0.396,0.392,0.344,0.292,0.272,0.297,0.354,0.427,0.506,0.602,0.694,0.755,0.778,0.786,0.798,0.815,0.825,0.826,0.822,0.81,0.782,0.73,0.674,0.646,0.662,0.688,0.688,0.669,0.664,0.7,0.746,0.778,0.789,0.792,0.792,0.791,0.798,0.813,0.839,0.869,0.9,0.925,0.939,0.942,0.932,0.904,0.851,0.783,0.73,0.721,0.757,0.815,0.868,0.904,0.915,0.905,0.881,0.859,0.844,0.83,0.809,0.788,0.788,0.809,0.832,0.831,0.804,0.764,0.729,0.692,0.642,0.573,0.523,0.526,0.602,0.708,0.794,0.83,0.821,0.781,0.742,0.739,0.778,0.832,0.872,0.886,0.879,0.864,0.856,0.859,0.865,0.857,0.823,0.768,0.717,0.7,0.716,0.741,0.756,0.755,0.738,0.702,0.66,0.636,0.647,0.68,0.708,0.715,0.706,0.692,0.681,0.666,0.646,0.623,0.607,0.599,0.595,0.589,0.58,0.568,0.555,0.543,0.533,0.525,0.517,0.504,0.487,0.466,0.437,0.397,0.343,0.286,0.233,0.189,0.163,0.169,0.224,0.322,0.433,0.537,0.639,0.742,0.831,0.888,0.914,0.915,0.9,0.884,0.88,0.888,0.896,0.89,0.865,0.837,0.829,0.847,0.87,0.874,0.856,0.828,0.809,0.788,0.76,0.734,0.739,0.779,0.825,0.845,0.827,0.787,0.758,0.771,0.814,0.86,0.887,0.896,0.884,0.848,0.782,0.693,0.594,0.499,0.416,0.343,0.281,0.229,0.186,0.15,0.121,0.097,0.078,0.062,0.05,0.04,0.031,0.028,0.038,0.078,0.169,0.299,0.428,0.521,0.573,0.581,0.549,0.486,0.411,0.339,0.278,0.226,0.184,0.148,0.119,0.096,0.077,0.061,0.049,0.039,0.031,0.025,0.029,0.061,0.165,0.348,0.535,0.655,0.714,0.753,0.78,0.788,0.768,0.742,0.745,0.787,0.839,0.87,0.868,0.841,0.809,0.788,0.766,0.731,0.697,0.697,0.744,0.801,0.831,0.819,0.787,0.772,0.8,0.845,0.873,0.865,0.824,0.77,0.726,0.702,0.691,0.685,0.684,0.686,0.68,0.652,0.598,0.521,0.439,0.363,0.298,0.244,0.198,0.16,0.129,0.104,0.083,0.067,0.053,0.042,0.034,0.027,0.021,0.017,0.022,0.051,0.138,0.263,0.36,0.386,0.394,0.441,0.549,0.666,0.738,0.748,0.714,0.681,0.691,0.756,0.839,0.905,0.942,0.957,0.959,0.954,0.945,0.926,0.888,0.824,0.745,0.686,0.674,0.708,0.758,0.8,0.828,0.847,0.861,0.87,0.87,0.858,0.827,0.79,0.773,0.787,0.804,0.8,0.777,0.756,0.751,0.764,0.796,0.838,0.874,0.895,0.902,0.899,0.892,0.883,0.87,0.85,0.817,0.763,0.685,0.594,0.506,0.445,0.438,0.495,0.601,0.706,0.776,0.809,0.826,0.84,0.855,0.865,0.868,0.864,0.858,0.856,0.861,0.874,0.887,0.891,0.885,0.876,0.879,0.895,0.918,0.935,0.94,0.933,0.913,0.89,0.874,0.866,0.855,0.835,0.814,0.815,0.846,0.886,0.909,0.909,0.893,0.876,0.867,0.864,0.861,0.854,0.839,0.809,0.753,0.684,0.637,0.646,0.697,0.751,0.78,0.79,0.793,0.796,0.799,0.805,0.814,0.821,0.822,0.819,0.821,0.831,0.846,0.858,0.863,0.864,0.862,0.853,0.829,0.785,0.73,0.688,0.667,0.661,0.646,0.622,0.609,0.632,0.676,0.715,0.729,0.728,0.724,0.724,0.727,0.73,0.729,0.714,0.678,0.617,0.556,0.525,0.542,0.576,0.592,0.571,0.519,0.451,0.379,0.312,0.255,0.208,0.168,0.136,0.11,0.091,0.077,0.067,0.06,0.053,0.046,0.042,0.056,0.113,0.24,0.407,0.54,0.609,0.65,0.707,0.779,0.839,0.87,0.882,0.886,0.886,0.876,0.852,0.818,0.795,0.8,0.826,0.849,0.849,0.821,0.764,0.695,0.632,0.599,0.598,0.619,0.642,0.646,0.632,0.615,0.616,0.626,0.627,0.608,0.568,0.51,0.44,0.368,0.302,0.247,0.201,0.162,0.131,0.105,0.084,0.067,0.054,0.043,0.034,0.039,0.072,0.162,0.283,0.375,0.425,0.486,0.593,0.713,0.803,0.851,0.876,0.889,0.896,0.902,0.917,0.94,0.961,0.974,0.981,0.983,0.979,0.967,0.949,0.929,0.907,0.89,0.888,0.899,0.909,0.898,0.858,0.796,0.739,0.712,0.707,0.698,0.673,0.641,0.624,0.627,0.646,0.674,0.714,0.769,0.825,0.867,0.889,0.894,0.89,0.877,0.854,0.825,0.802,0.797,0.808,0.815,0.805,0.776,0.744,0.726,0.734,0.761,0.787,0.8,0.801,0.808,0.829,0.857,0.882,0.896,0.899,0.899,0.904,0.91,0.906,0.879,0.821,0.737,0.638,0.543,0.457,0.382,0.316,0.259,0.216,0.2,0.23,0.319,0.452,0.589,0.689,0.744,0.772,0.795,0.828,0.868,0.904,0.928,0.94,0.943,0.946,0.953,0.961,0.966,0.965,0.956,0.939,0.921,0.9,0.877,0.849,0.829,0.813,0.795,0.761,0.716,0.686,0.694,0.728,0.758,0.766,0.762,0.754,0.742,0.716,0.672,0.626,0.6,0.614,0.656,0.707,0.749,0.773,0.779,0.772,0.756,0.735,0.708,0.666,0.606,0.528,0.446,0.369,0.304,0.249,0.202,0.164,0.132,0.106,0.085,0.068,0.054,0.043,0.04,0.049,0.083,0.155,0.275,0.437,0.603,0.738,0.825,0.873,0.886,0.868,0.819,0.763,0.735,0.755,0.798,0.832,0.843,0.843,0.842,0.85,0.87,0.896,0.918,0.93,0.933,0.931,0.927,0.921,0.914,0.909,0.909,0.914,0.912,0.894,0.861,0.827,0.814,0.82,0.832,0.838,0.834,0.817,0.779,0.718,0.643,0.566,0.492,0.419,0.349,0.286,0.233,0.189,0.153,0.123,0.099,0.079,0.063,0.051,0.04,0.032,0.026,0.02,0.019,0.029,0.063,0.142,0.266,0.406,0.523,0.589,0.596,0.556,0.486,0.409,0.337,0.276,0.225,0.182,0.147,0.119,0.095,0.076,0.061,0.049,0.039,0.031,0.025,0.019,0.023,0.051,0.138,0.292,0.47,0.613,0.703,0.753,0.78,0.804,0.818,0.822,0.823,0.843,0.87,0.882,0.871,0.847,0.83,0.83,0.843,0.858,0.867,0.867,0.863,0.861,0.86,0.848,0.816,0.756,0.691,0.65,0.66,0.7,0.735,0.744,0.734,0.72,0.706,0.684,0.641,0.574,0.495,0.414,0.342,0.28,0.228,0.185,0.15,0.121,0.097,0.078,0.062,0.049,0.039,0.031,0.025,0.02,0.016,0.02,0.048,0.139,0.289,0.447,0.563,0.653,0.739,0.819,0.881,0.922,0.947,0.957,0.957,0.95,0.941,0.936,0.935,0.938,0.947,0.953,0.952,0.945,0.939,0.939,0.94,0.937,0.931,0.922,0.908,0.88,0.829,0.758,0.697,0.685,0.732,0.795,0.839,0.855,0.862,0.868,0.868,0.848,0.808,0.765,0.744,0.75,0.771,0.791,0.796,0.777,0.735,0.687,0.65,0.618,0.577,0.531,0.51,0.538,0.606,0.682,0.743,0.784,0.812,0.832,0.847,0.857,0.854,0.826,0.783,0.75,0.752,0.767,0.769,0.752,0.736,0.729,0.729,0.739,0.769,0.811,0.848,0.867,0.869,0.859,0.84,0.815,0.787,0.754,0.712,0.652,0.573,0.487,0.405,0.334,0.273,0.223,0.18,0.146,0.117,0.101,0.112,0.173,0.297,0.439,0.559,0.65,0.745,0.835,0.905,0.944,0.963,0.971,0.973,0.972,0.967,0.958,0.95,0.945,0.943,0.942,0.942,0.943,0.935,0.917,0.892,0.878,0.875,0.874,0.867,0.861,0.865,0.877,0.892,0.903,0.907,0.897,0.871,0.834,0.807,0.798,0.811,0.836,0.867,0.891,0.903,0.898,0.871,0.815,0.732,0.634,0.537,0.449,0.372,0.305,0.25,0.203,0.164,0.132,0.106,0.085,0.068,0.055,0.043,0.035,0.028,0.029,0.047,0.102,0.192,0.282,0.325,0.312,0.272,0.243,0.256,0.319,0.406,0.474,0.488,0.459,0.42,0.402,0.413,0.437,0.455,0.454,0.432,0.389,0.339,0.305,0.304,0.329,0.359,0.374,0.371,0.352,0.32,0.276,0.229,0.186,0.15,0.121,0.097,0.078,0.062,0.05,0.04,0.032,0.025,0.02,0.016,0.013,0.01,0.013,0.031,0.091,0.197,0.308,0.385,0.439,0.497,0.546,0.577,0.59,0.606,0.618,0.625,0.64,0.684,0.747,0.8,0.824,0.817,0.785,0.741,0.695,0.654,0.616,0.582,0.552,0.525,0.5,0.479,0.46,0.443,0.428,0.414,0.395,0.367,0.326,0.277,0.229,0.189,0.178,0.218,0.332,0.488,0.628,0.71,0.743,0.749,0.752,0.777,0.824,0.871,0.897,0.893,0.871,0.853,0.863,0.892,0.921,0.939,0.947,0.949,0.947,0.94,0.924,0.889,0.83,0.745,0.646,0.547,0.458,0.379,0.312,0.255,0.207,0.168,0.135,0.109,0.087,0.07,0.056,0.045,0.035,0.028,0.022,0.018,0.014,0.011,0.009,0.007,0.006,0.004,0.003,0.003,0.002,0.002,0.001,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]}}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 960
 * @framerIntrinsicHeight 540
 */
export default function EnergyCall(props: Props) {
    const { call = "1", audio, layout = "auto", autoPlay = false, voiceLabel = "Avoca Voice: Jennifer", previewTime = 45, style } = props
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

addPropertyControls(EnergyCall, {
    audio: { type: ControlType.File, title: "Audio", allowedFileTypes: ["mp3", "m4a", "wav"] },
    layout: { type: ControlType.Enum, title: "Layout", options: ["auto", "desktop", "mobile"], optionTitles: ["Auto", "Desktop 16:9", "Mobile"], defaultValue: "auto" },
    autoPlay: { type: ControlType.Boolean, title: "Autoplay", defaultValue: false },
    endCard: { type: ControlType.Boolean, title: "End card", defaultValue: true },
    voiceLabel: { type: ControlType.String, title: "Voice label", defaultValue: "Avoca Voice: Jennifer" },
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

