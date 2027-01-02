"use strict";
const cents = (x) => Math.round((Number(x) + Number.EPSILON) * 100) / 100;
module.exports = { cents };
