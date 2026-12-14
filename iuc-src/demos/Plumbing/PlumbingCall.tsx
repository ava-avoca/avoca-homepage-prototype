// plumbing · real AI call (bleeped). Standalone: paste into Framer as PlumbingCall and upload PlumbingCall.mp3 in the Audio control.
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

const CALLS: Record<string, CallData> = {"1":{"name":"Alex-call-3-plumbing-after-hours-no-hot-water","tag":"After-Hours Water Heater Call","cols":["Customer","Issue","Fee","Appointment"],"lead":0.6,"end":71.482,"total":75.68,"fps":30,"nodes":[7.6,27.8,40.2,50.5,56.1],"ev":[[7.6,1,"val","No hot water"],[20.9,2,"proc","Checking fees"],[21.6,0,"proc","Searching CRM"],[27.8,2,"done","$0 service call fee"],[30.9,0,"val","Existing · 3 addresses"],[40.2,0,"done","Existing customer"],[46.2,3,"proc","Checking schedule"],[50.5,3,"val","Tonight · After hours"],[53.3,1,"done","No hot water"],[56.1,3,"done","Booked · Tonight"],[63.9,2,"done","$0 dispatch fee"]],"spk":[[0.6,3.65,"AI"],[4.15,17.41,"C"],[17.81,24.99,"AI"],[25.54,30.44,"AI"],[30.74,38.57,"AI"],[39.07,40.07,"C"],[40.57,47.81,"AI"],[48.41,54.49,"AI"],[54.99,55.39,"C"],[55.84,67.84,"AI"],[68.34,68.94,"C"],[69.34,71.48,"AI"]],"caps":[{"s":0.6,"e":1.94,"tok":[["It's",0.6,0],["a",0.82,0],["great",0.92,0],["day",1.08,0],["at",1.28,0],["[B].",1.4,1]]},{"s":1.94,"e":4.15,"tok":[["This",1.94,0],["is",2.14,0],["Alex,",2.36,0],["how",2.74,0],["can",2.84,0],["I",2.98,0],["help",3.08,0],["you",3.2,0],["today?",3.34,0]]},{"s":4.15,"e":6.5,"tok":[["Hey",4.15,0],["Mr.",4.34,0],["Alex,",4.68,0],["our",5.04,0],["hot",5.2,0],["water",5.44,0],["heater",5.68,0],["has",6.02,0]]},{"s":6.5,"e":8.36,"tok":[["stopped",6.5,0],["heating",7.0,0],["water,",7.4,0]]},{"s":8.36,"e":9.72,"tok":[["and",8.36,0],["it",8.44,0],["could",8.66,0],["be",8.86,0],["something",9.14,0],["as",9.38,0],["simple",9.52,0]]},{"s":9.72,"e":11.3,"tok":[["as",9.72,0],["a",9.86,0],["pilot",10.0,0],["light",10.22,0],["has",10.44,0],["gone",10.58,0],["out,",10.74,0]]},{"s":11.3,"e":13.4,"tok":[["and",11.3,0],["we",11.4,0],["cannot",11.54,0],["figure",11.9,0],["that",12.4,0],["out.",12.7,0]]},{"s":13.4,"e":16.24,"tok":[["I",13.4,0],["was",13.46,0],["wondering",13.54,0],["what",13.84,0],["your",14.34,0],["service",14.74,0],["call",15.28,0],["fee",15.56,0],["is,",15.88,0]]},{"s":16.24,"e":17.76,"tok":[["and",16.24,0],["availability?",16.56,0]]},{"s":17.81,"e":19.66,"tok":[["I'm",17.81,0],["sorry",18.04,0],["you're",18.24,0],["dealing",18.46,0],["with",18.66,0],["no",18.84,0],["hot",19.0,0],["water.",19.2,0]]},{"s":19.66,"e":20.76,"tok":[["I",19.66,0],["can",19.86,0],["help",19.98,0],["with",20.12,0],["that.",20.3,0]]},{"s":20.76,"e":22.98,"tok":[["Let",20.76,0],["me",20.86,0],["check",21.0,0],["our",21.16,0],["service",21.4,0],["call",21.68,0],["fee",21.88,0],["and",22.18,0],["find",22.56,0],["the",22.78,0]]},{"s":22.98,"e":25.54,"tok":[["soonest",22.98,0],["opening",23.34,0],["for",23.64,0],["a",23.92,0],["technician",24.1,0],["to",24.4,0],["come",24.62,0],["out.",24.76,0]]},{"s":25.54,"e":27.44,"tok":[["For",25.54,0],["a",25.62,0],["water",25.8,0],["heater",26.04,0],["issue",26.24,0],["like",26.58,0],["yours,",26.82,0]]},{"s":27.44,"e":28.94,"tok":[["there's",27.44,0],["no",27.72,0],["service",27.88,0],["call",28.22,0],["fee",28.42,0],["during",28.68,0]]},{"s":28.94,"e":30.76,"tok":[["regular",28.94,0],["hours",29.32,0],["for",29.66,0],["homeowners.",29.94,0]]},{"s":30.76,"e":31.92,"tok":[["I",30.76,0],["just",30.84,0],["need",31.0,0],["to",31.18,0],["confirm",31.32,0],["which",31.68,0]]},{"s":31.92,"e":33.68,"tok":[["address",31.92,0],["you",32.22,0],["need",32.42,0],["service",32.6,0],["at.",32.9,0]]},{"s":33.68,"e":38.73,"tok":[["Could",33.68,0],["you",33.76,0],["tell",33.9,0],["me",34.1,0],["if",34.28,0],["it's",34.42,0],["[B],",34.69,1],["[B],",35.97,1],["or",37.42,0],["[B]?",37.53,1]]},{"s":39.07,"e":40.27,"tok":[["[B]",39.07,1]]},{"s":40.57,"e":41.19,"tok":[["Thank",40.57,0],["you.",40.75,0]]},{"s":41.19,"e":43.15,"tok":[["I'll",41.19,0],["check",41.35,0],["our",41.51,0],["earliest",41.71,0],["available",42.01,0],["opening",42.53,0],["for",42.91,0]]},{"s":43.15,"e":44.43,"tok":[["a",43.15,0],["technician",43.35,0],["to",43.67,0],["come",43.89,0],["out",44.03,0],["and",44.23,0]]},{"s":44.43,"e":46.09,"tok":[["help",44.43,0],["with",44.55,0],["your",44.73,0],["water",44.93,0],["heater.",45.17,0]]},{"s":46.09,"e":48.43,"tok":[["One",46.09,0],["moment",46.27,0],["while",46.55,0],["I",46.73,0],["pull",46.89,0],["up",47.03,0],["the",47.19,0],["schedule.",47.37,0]]},{"s":48.43,"e":50.59,"tok":[["The",48.43,0],["earliest",48.53,0],["opening",48.83,0],["I",49.19,0],["have",49.39,0],["is",49.59,0],["for",49.75,0],["tonight,",49.93,0]]},{"s":50.59,"e":51.95,"tok":[["Monday,",50.59,0],["November",50.93,0],["2nd.",51.21,0]]},{"s":51.95,"e":53.21,"tok":[["Would",51.95,0],["you",52.13,0],["like",52.23,0],["to",52.39,0],["book",52.55,0],["that",52.67,0],["slot",52.91,0]]},{"s":53.21,"e":55.01,"tok":[["for",53.21,0],["your",53.41,0],["water",53.59,0],["heater",53.83,0],["service?",54.05,0]]},{"s":55.01,"e":55.84,"tok":[["Yes.",55.01,0]]},{"s":55.84,"e":58.51,"tok":[["You're",55.84,0],["all",56.15,0],["booked",56.27,0],["for",56.53,0],["Monday,",56.83,0],["November",57.49,0],["2nd.",57.73,0]]},{"s":58.51,"e":60.35,"tok":[["Our",58.51,0],["technician",58.67,0],["will",59.05,0],["call",59.31,0],["you",59.49,0],["shortly",59.67,0],["with",60.03,0]]},{"s":60.35,"e":63.29,"tok":[["further",60.35,0],["information",60.69,0],["regarding",61.25,0],["time",61.67,0],["of",61.95,0],["arrival.",62.13,0]]},{"s":63.29,"e":65.93,"tok":[["There",63.29,0],["is",63.45,0],["no",63.67,0],["dispatch",63.95,0],["fee",64.35,0],["for",64.65,0],["this",64.87,0],["visit.",65.01,0]]},{"s":65.93,"e":66.97,"tok":[["Is",65.93,0],["there",66.07,0],["anything",66.29,0],["else",66.61,0],["I",66.83,0]]},{"s":66.97,"e":68.65,"tok":[["can",66.97,0],["help",67.07,0],["you",67.23,0],["with",67.37,0],["tonight?",67.51,0]]},{"s":68.65,"e":69.34,"tok":[["No.",68.65,0]]},{"s":69.34,"e":70.65,"tok":[["Thank",69.34,0],["you",69.49,0],["for",69.61,0],["choosing",69.77,0],["[B].",70.0,1]]},{"s":70.65,"e":72.35,"tok":[["Have",70.65,0],["a",70.89,0],["great",71.03,0],["night!",71.15,0]]}],"lvl":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.006,0.04,0.131,0.242,0.321,0.366,0.41,0.453,0.488,0.521,0.579,0.665,0.752,0.812,0.837,0.836,0.827,0.829,0.849,0.876,0.898,0.911,0.908,0.888,0.857,0.829,0.81,0.801,0.795,0.79,0.785,0.78,0.777,0.773,0.77,0.767,0.764,0.76,0.747,0.721,0.677,0.631,0.603,0.602,0.609,0.601,0.575,0.546,0.535,0.555,0.61,0.687,0.768,0.837,0.887,0.918,0.931,0.932,0.919,0.889,0.837,0.765,0.679,0.6,0.557,0.574,0.642,0.709,0.743,0.741,0.728,0.724,0.736,0.758,0.786,0.818,0.849,0.866,0.86,0.831,0.801,0.78,0.773,0.77,0.766,0.763,0.765,0.775,0.789,0.798,0.795,0.771,0.721,0.644,0.553,0.463,0.384,0.316,0.258,0.21,0.17,0.137,0.11,0.089,0.071,0.057,0.06,0.099,0.214,0.395,0.581,0.713,0.792,0.835,0.855,0.863,0.862,0.861,0.867,0.887,0.91,0.932,0.951,0.964,0.972,0.973,0.968,0.952,0.917,0.856,0.771,0.694,0.664,0.706,0.784,0.846,0.867,0.857,0.838,0.837,0.865,0.904,0.929,0.929,0.908,0.882,0.877,0.899,0.93,0.952,0.961,0.96,0.953,0.936,0.903,0.849,0.785,0.73,0.7,0.692,0.701,0.725,0.769,0.821,0.868,0.9,0.917,0.921,0.911,0.887,0.857,0.829,0.809,0.8,0.8,0.793,0.76,0.695,0.606,0.513,0.427,0.353,0.29,0.239,0.226,0.271,0.396,0.562,0.715,0.813,0.857,0.855,0.813,0.74,0.654,0.566,0.489,0.434,0.415,0.43,0.466,0.507,0.542,0.571,0.59,0.6,0.601,0.6,0.605,0.628,0.679,0.748,0.814,0.86,0.882,0.889,0.89,0.892,0.893,0.889,0.869,0.825,0.751,0.656,0.557,0.466,0.388,0.323,0.272,0.231,0.195,0.168,0.163,0.2,0.288,0.406,0.505,0.544,0.525,0.485,0.465,0.476,0.498,0.503,0.507,0.54,0.624,0.719,0.784,0.801,0.787,0.766,0.756,0.764,0.778,0.786,0.778,0.768,0.771,0.796,0.821,0.832,0.83,0.823,0.818,0.811,0.794,0.768,0.744,0.739,0.744,0.743,0.735,0.738,0.76,0.791,0.815,0.826,0.826,0.808,0.774,0.741,0.737,0.766,0.803,0.827,0.839,0.846,0.851,0.851,0.846,0.843,0.853,0.871,0.884,0.886,0.877,0.86,0.839,0.817,0.804,0.812,0.837,0.863,0.879,0.884,0.884,0.889,0.9,0.913,0.923,0.918,0.891,0.831,0.743,0.642,0.544,0.455,0.377,0.31,0.263,0.247,0.272,0.332,0.416,0.505,0.581,0.627,0.636,0.62,0.6,0.59,0.596,0.616,0.643,0.675,0.713,0.754,0.791,0.815,0.823,0.817,0.794,0.75,0.681,0.598,0.51,0.442,0.413,0.432,0.471,0.498,0.497,0.486,0.483,0.485,0.484,0.492,0.527,0.598,0.679,0.744,0.78,0.794,0.797,0.793,0.782,0.769,0.759,0.753,0.742,0.714,0.659,0.581,0.494,0.411,0.339,0.278,0.226,0.183,0.148,0.119,0.096,0.083,0.089,0.127,0.196,0.282,0.364,0.434,0.482,0.503,0.514,0.536,0.59,0.666,0.74,0.793,0.823,0.836,0.839,0.833,0.809,0.759,0.68,0.586,0.508,0.48,0.519,0.598,0.668,0.689,0.657,0.587,0.512,0.464,0.464,0.509,0.577,0.644,0.698,0.736,0.761,0.775,0.777,0.763,0.731,0.682,0.621,0.561,0.528,0.542,0.605,0.687,0.752,0.787,0.796,0.794,0.786,0.771,0.74,0.694,0.645,0.608,0.589,0.596,0.64,0.718,0.801,0.859,0.883,0.872,0.826,0.756,0.692,0.66,0.658,0.67,0.684,0.703,0.734,0.779,0.829,0.873,0.903,0.916,0.916,0.904,0.884,0.86,0.842,0.83,0.82,0.804,0.778,0.748,0.723,0.709,0.708,0.709,0.702,0.683,0.66,0.65,0.655,0.671,0.695,0.728,0.764,0.792,0.807,0.811,0.806,0.797,0.789,0.783,0.777,0.767,0.754,0.737,0.718,0.694,0.667,0.637,0.598,0.541,0.47,0.395,0.325,0.266,0.216,0.175,0.142,0.114,0.091,0.074,0.072,0.101,0.187,0.319,0.442,0.505,0.511,0.502,0.522,0.6,0.715,0.826,0.901,0.943,0.96,0.966,0.964,0.959,0.95,0.937,0.921,0.908,0.901,0.897,0.891,0.881,0.866,0.847,0.827,0.806,0.783,0.755,0.732,0.724,0.735,0.755,0.769,0.777,0.786,0.803,0.822,0.836,0.838,0.838,0.846,0.867,0.895,0.918,0.93,0.929,0.92,0.907,0.889,0.862,0.816,0.747,0.659,0.571,0.515,0.517,0.581,0.66,0.716,0.734,0.739,0.743,0.755,0.774,0.795,0.803,0.793,0.768,0.743,0.716,0.684,0.646,0.63,0.644,0.675,0.704,0.722,0.725,0.707,0.663,0.591,0.506,0.421,0.354,0.318,0.331,0.395,0.481,0.555,0.596,0.614,0.615,0.611,0.623,0.668,0.734,0.784,0.8,0.79,0.784,0.792,0.801,0.791,0.761,0.73,0.719,0.737,0.765,0.784,0.784,0.77,0.742,0.702,0.657,0.63,0.639,0.684,0.739,0.778,0.782,0.748,0.688,0.634,0.619,0.647,0.694,0.735,0.761,0.771,0.765,0.736,0.682,0.604,0.517,0.441,0.392,0.375,0.381,0.389,0.383,0.385,0.424,0.515,0.621,0.7,0.735,0.74,0.73,0.707,0.669,0.611,0.554,0.522,0.532,0.567,0.605,0.633,0.646,0.64,0.613,0.579,0.568,0.594,0.648,0.702,0.725,0.715,0.686,0.664,0.652,0.642,0.627,0.603,0.572,0.529,0.473,0.42,0.396,0.421,0.485,0.553,0.59,0.592,0.587,0.606,0.652,0.691,0.697,0.673,0.648,0.641,0.65,0.654,0.645,0.626,0.602,0.578,0.557,0.539,0.522,0.502,0.487,0.487,0.506,0.526,0.535,0.533,0.528,0.525,0.523,0.518,0.506,0.478,0.429,0.368,0.305,0.249,0.203,0.164,0.132,0.106,0.085,0.068,0.054,0.043,0.035,0.027,0.024,0.033,0.076,0.193,0.381,0.578,0.719,0.799,0.845,0.883,0.92,0.951,0.968,0.975,0.976,0.973,0.967,0.957,0.944,0.931,0.92,0.911,0.906,0.904,0.904,0.904,0.901,0.893,0.877,0.851,0.822,0.797,0.784,0.78,0.786,0.802,0.824,0.842,0.844,0.821,0.777,0.737,0.723,0.74,0.775,0.811,0.836,0.85,0.854,0.849,0.835,0.81,0.77,0.715,0.647,0.571,0.491,0.412,0.342,0.291,0.275,0.308,0.386,0.474,0.536,0.557,0.562,0.581,0.63,0.696,0.749,0.766,0.745,0.709,0.691,0.713,0.758,0.796,0.81,0.805,0.786,0.751,0.703,0.661,0.652,0.69,0.753,0.808,0.831,0.817,0.771,0.714,0.675,0.672,0.691,0.712,0.72,0.714,0.703,0.701,0.708,0.714,0.71,0.696,0.677,0.665,0.676,0.713,0.757,0.786,0.793,0.788,0.783,0.783,0.787,0.796,0.808,0.825,0.842,0.86,0.874,0.884,0.887,0.884,0.873,0.854,0.826,0.787,0.741,0.701,0.679,0.674,0.68,0.691,0.708,0.725,0.732,0.727,0.714,0.7,0.684,0.664,0.637,0.607,0.578,0.55,0.522,0.49,0.449,0.4,0.342,0.284,0.231,0.188,0.152,0.122,0.107,0.125,0.202,0.347,0.505,0.619,0.677,0.706,0.712,0.697,0.67,0.661,0.678,0.705,0.722,0.723,0.717,0.705,0.689,0.677,0.671,0.661,0.631,0.589,0.563,0.582,0.637,0.698,0.737,0.749,0.742,0.727,0.721,0.731,0.748,0.754,0.744,0.731,0.721,0.71,0.692,0.683,0.703,0.754,0.81,0.844,0.842,0.81,0.763,0.722,0.696,0.682,0.672,0.666,0.663,0.654,0.626,0.577,0.529,0.52,0.567,0.651,0.729,0.773,0.782,0.767,0.74,0.697,0.646,0.604,0.596,0.619,0.653,0.68,0.694,0.684,0.646,0.576,0.492,0.409,0.338,0.277,0.225,0.183,0.148,0.119,0.095,0.08,0.082,0.118,0.205,0.324,0.427,0.49,0.54,0.59,0.63,0.646,0.655,0.685,0.738,0.789,0.817,0.821,0.811,0.798,0.788,0.784,0.779,0.761,0.728,0.694,0.679,0.672,0.651,0.604,0.548,0.493,0.457,0.45,0.487,0.547,0.607,0.649,0.677,0.697,0.711,0.721,0.728,0.733,0.736,0.739,0.74,0.742,0.743,0.743,0.744,0.744,0.744,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.742,0.735,0.722,0.699,0.662,0.609,0.538,0.461,0.402,0.382,0.412,0.475,0.546,0.604,0.645,0.674,0.695,0.709,0.72,0.727,0.732,0.736,0.738,0.74,0.742,0.743,0.743,0.744,0.744,0.744,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.744,0.739,0.725,0.693,0.638,0.562,0.477,0.396,0.327,0.267,0.218,0.176,0.142,0.122,0.128,0.182,0.3,0.46,0.603,0.69,0.726,0.736,0.739,0.74,0.742,0.743,0.743,0.744,0.744,0.744,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.745,0.743,0.727,0.688,0.618,0.532,0.444,0.368,0.302,0.247,0.2,0.162,0.131,0.105,0.084,0.067,0.054,0.053,0.076,0.145,0.258,0.384,0.488,0.563,0.617,0.654,0.681,0.699,0.712,0.722,0.728,0.733,0.737,0.739,0.741,0.742,0.743,0.743,0.744,0.744,0.744,0.745,0.745,0.745,0.745,0.745,0.745,0.744,0.73,0.692,0.624,0.537,0.449,0.372,0.306,0.25,0.203,0.164,0.132,0.106,0.085,0.068,0.065,0.09,0.171,0.311,0.469,0.582,0.626,0.617,0.592,0.585,0.6,0.618,0.615,0.586,0.537,0.474,0.407,0.341,0.286,0.261,0.284,0.364,0.465,0.539,0.563,0.578,0.619,0.696,0.762,0.797,0.804,0.822,0.858,0.898,0.923,0.933,0.936,0.939,0.943,0.945,0.944,0.941,0.937,0.93,0.912,0.878,0.828,0.777,0.742,0.723,0.719,0.732,0.767,0.81,0.845,0.864,0.869,0.863,0.852,0.843,0.839,0.839,0.838,0.84,0.843,0.839,0.819,0.783,0.748,0.724,0.711,0.697,0.677,0.648,0.604,0.551,0.508,0.5,0.531,0.577,0.602,0.595,0.578,0.586,0.633,0.689,0.714,0.696,0.656,0.63,0.629,0.645,0.653,0.645,0.625,0.6,0.579,0.563,0.546,0.524,0.498,0.486,0.501,0.54,0.577,0.601,0.617,0.64,0.669,0.697,0.713,0.711,0.687,0.649,0.611,0.582,0.574,0.595,0.646,0.704,0.74,0.739,0.717,0.698,0.684,0.661,0.621,0.581,0.562,0.571,0.598,0.63,0.664,0.703,0.745,0.78,0.799,0.802,0.794,0.778,0.757,0.738,0.726,0.721,0.717,0.71,0.703,0.696,0.681,0.647,0.588,0.511,0.429,0.355,0.291,0.238,0.193,0.156,0.126,0.101,0.081,0.065,0.052,0.041,0.033,0.026,0.027,0.05,0.13,0.289,0.483,0.632,0.716,0.762,0.797,0.833,0.861,0.875,0.875,0.866,0.852,0.832,0.807,0.789,0.79,0.811,0.838,0.861,0.873,0.868,0.848,0.819,0.804,0.814,0.845,0.875,0.893,0.897,0.882,0.841,0.775,0.704,0.646,0.603,0.562,0.526,0.514,0.544,0.611,0.682,0.724,0.728,0.706,0.68,0.663,0.654,0.647,0.636,0.609,0.561,0.492,0.416,0.343,0.281,0.229,0.186,0.15,0.121,0.097,0.078,0.062,0.05,0.04,0.032,0.025,0.021,0.024,0.05,0.127,0.273,0.458,0.635,0.773,0.863,0.911,0.936,0.95,0.957,0.954,0.935,0.903,0.877,0.877,0.896,0.91,0.907,0.887,0.862,0.842,0.828,0.816,0.802,0.79,0.785,0.787,0.791,0.796,0.805,0.822,0.843,0.861,0.867,0.86,0.842,0.816,0.78,0.732,0.686,0.657,0.656,0.661,0.653,0.627,0.602,0.59,0.598,0.621,0.661,0.709,0.753,0.779,0.784,0.767,0.728,0.664,0.582,0.499,0.424,0.364,0.327,0.332,0.389,0.492,0.602,0.68,0.721,0.749,0.784,0.824,0.849,0.853,0.842,0.828,0.816,0.805,0.798,0.798,0.803,0.803,0.794,0.78,0.767,0.754,0.732,0.701,0.675,0.676,0.702,0.732,0.741,0.721,0.684,0.649,0.617,0.579,0.525,0.456,0.383,0.315,0.258,0.21,0.17,0.137,0.11,0.102,0.125,0.193,0.285,0.373,0.445,0.525,0.621,0.719,0.797,0.841,0.846,0.822,0.785,0.756,0.735,0.726,0.736,0.767,0.794,0.789,0.753,0.723,0.735,0.782,0.829,0.843,0.815,0.748,0.668,0.61,0.607,0.658,0.737,0.811,0.86,0.876,0.857,0.799,0.726,0.672,0.665,0.691,0.726,0.755,0.774,0.786,0.792,0.799,0.817,0.842,0.864,0.876,0.879,0.876,0.869,0.857,0.843,0.832,0.825,0.819,0.813,0.805,0.788,0.758,0.723,0.702,0.713,0.752,0.794,0.819,0.823,0.815,0.804,0.784,0.744,0.677,0.59,0.498,0.415,0.342,0.28,0.228,0.185,0.15,0.121,0.097,0.078,0.062,0.05,0.04,0.042,0.068,0.15,0.3,0.486,0.636,0.716,0.732,0.705,0.652,0.581,0.5,0.419,0.346,0.284,0.231,0.188,0.152,0.122,0.098,0.079,0.063,0.05,0.04,0.032,0.026,0.027,0.047,0.113,0.249,0.437,0.621,0.764,0.861,0.922,0.956,0.972,0.974,0.965,0.95,0.942,0.947,0.957,0.956,0.936,0.886,0.815,0.739,0.68,0.659,0.675,0.711,0.742,0.761,0.768,0.765,0.75,0.726,0.703,0.694,0.704,0.721,0.73,0.732,0.741,0.769,0.811,0.851,0.877,0.889,0.889,0.879,0.863,0.846,0.83,0.809,0.783,0.758,0.743,0.735,0.729,0.725,0.723,0.714,0.689,0.658,0.64,0.656,0.692,0.721,0.722,0.698,0.665,0.633,0.599,0.553,0.489,0.415,0.344,0.282,0.23,0.187,0.163,0.172,0.233,0.345,0.478,0.575,0.614,0.615,0.625,0.668,0.719,0.74,0.717,0.675,0.652,0.658,0.681,0.695,0.695,0.687,0.679,0.67,0.658,0.646,0.637,0.622,0.594,0.562,0.56,0.606,0.685,0.759,0.805,0.823,0.818,0.8,0.772,0.739,0.704,0.677,0.67,0.69,0.73,0.768,0.786,0.777,0.75,0.721,0.703,0.697,0.694,0.688,0.677,0.665,0.655,0.642,0.619,0.582,0.531,0.471,0.422,0.409,0.454,0.532,0.608,0.654,0.679,0.692,0.697,0.693,0.678,0.647,0.598,0.542,0.5,0.481,0.478,0.487,0.508,0.536,0.561,0.57,0.563,0.545,0.52,0.492,0.465,0.443,0.43,0.421,0.422,0.44,0.485,0.544,0.599,0.632,0.64,0.624,0.59,0.544,0.496,0.464,0.454,0.46,0.467,0.467,0.461,0.452,0.44,0.424,0.408,0.4,0.406,0.427,0.459,0.496,0.531,0.556,0.565,0.557,0.539,0.519,0.502,0.481,0.445,0.392,0.331,0.271,0.221,0.179,0.145,0.116,0.094,0.075,0.06,0.048,0.038,0.03,0.024,0.019,0.015,0.012,0.01,0.008,0.009,0.021,0.072,0.202,0.391,0.573,0.698,0.774,0.815,0.834,0.837,0.829,0.808,0.773,0.726,0.677,0.638,0.626,0.646,0.695,0.751,0.79,0.801,0.794,0.79,0.799,0.807,0.796,0.757,0.71,0.682,0.687,0.711,0.73,0.731,0.713,0.681,0.635,0.582,0.536,0.516,0.519,0.529,0.521,0.489,0.447,0.418,0.415,0.43,0.448,0.466,0.474,0.462,0.425,0.383,0.363,0.386,0.439,0.489,0.509,0.507,0.5,0.493,0.473,0.433,0.375,0.312,0.255,0.208,0.168,0.136,0.109,0.088,0.07,0.056,0.045,0.036,0.028,0.022,0.019,0.021,0.036,0.073,0.125,0.184,0.25,0.338,0.443,0.54,0.612,0.658,0.684,0.696,0.697,0.693,0.686,0.676,0.655,0.624,0.594,0.582,0.587,0.599,0.612,0.634,0.667,0.691,0.689,0.66,0.627,0.617,0.627,0.638,0.633,0.614,0.591,0.576,0.579,0.597,0.611,0.608,0.593,0.587,0.602,0.632,0.662,0.677,0.661,0.61,0.542,0.487,0.462,0.467,0.491,0.529,0.57,0.604,0.617,0.6,0.554,0.485,0.408,0.337,0.276,0.225,0.182,0.147,0.118,0.095,0.076,0.061,0.049,0.039,0.031,0.024,0.019,0.015,0.012,0.01,0.008,0.006,0.008,0.022,0.079,0.211,0.399,0.587,0.727,0.81,0.839,0.829,0.788,0.721,0.635,0.542,0.453,0.375,0.308,0.252,0.205,0.166,0.134,0.113,0.116,0.161,0.256,0.364,0.434,0.453,0.45,0.447,0.446,0.44,0.43,0.418,0.406,0.412,0.45,0.524,0.6,0.652,0.671,0.669,0.665,0.668,0.68,0.694,0.709,0.719,0.726,0.732,0.736,0.738,0.74,0.742,0.743,0.743,0.744,0.743,0.734,0.707,0.654,0.58,0.494,0.413,0.353,0.336,0.378,0.463,0.553,0.61,0.627,0.618,0.606,0.617,0.661,0.719,0.761,0.77,0.755,0.735,0.729,0.742,0.762,0.778,0.782,0.766,0.722,0.648,0.559,0.468,0.388,0.319,0.261,0.213,0.172,0.139,0.112,0.09,0.072,0.057,0.046,0.036,0.029,0.023,0.018,0.015,0.011,0.009,0.007,0.006,0.005,0.004,0.003,0.002,0.002,0.001,0.001,0.001,0.001,0.001,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]}}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 960
 * @framerIntrinsicHeight 540
 */
export default function PlumbingCall(props: Props) {
    const { call = "1", audio, layout = "auto", autoPlay = false, voiceLabel = "Avoca Voice: Alex", previewTime = 45, style } = props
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

addPropertyControls(PlumbingCall, {
    audio: { type: ControlType.File, title: "Audio", allowedFileTypes: ["mp3", "m4a", "wav"] },
    layout: { type: ControlType.Enum, title: "Layout", options: ["auto", "desktop", "mobile"], optionTitles: ["Auto", "Desktop 16:9", "Mobile"], defaultValue: "auto" },
    autoPlay: { type: ControlType.Boolean, title: "Autoplay", defaultValue: false },
    endCard: { type: ControlType.Boolean, title: "End card", defaultValue: true },
    voiceLabel: { type: ControlType.String, title: "Voice label", defaultValue: "Avoca Voice: Alex" },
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

