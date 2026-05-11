import { answerFromData } from "./dataAnswerEngine";
import { disasterData } from "../data/sel";

/*
  Wrapper engine that preserves existing textual behavior from
  `answerFromData` but only returns chart data when the user
  explicitly requests it (e.g. "show", "graph", "chart").
*/

function reply(text, suggestions, chartData = null) {
    return { text, suggestions, chartData };
}

const chartGenerators = {
    floodDeaths: () => ({
        type: "line",
        title: "Annual Flood Deaths",
        data: Object.entries(disasterData.floods.yearly_summaries || {}).map(([y, d]) => ({ label: y, value: d.deaths || 0 })),
        xAxisLabel: "Year",
        yAxisLabel: "Deaths"
    }),

    floodEvacuations: () => ({
        type: "bar",
        title: "Flood Evacuations",
        data: Object.entries(disasterData.floods.yearly_summaries || {}).map(([y, d]) => ({ label: y, value: d.evacuations || 0 })),
        xAxisLabel: "Year",
        yAxisLabel: "People Evacuated"
    }),

    floodWardRisk: () => ({
        type: "bar",
        title: "Ward Flood Risk Levels",
        data: Object.entries(disasterData.floods.ward_risk_index || {}).map(([ward, risk]) => ({
            label: ward,
            value: risk === "Very High" ? 5 : risk === "High" ? 4 : risk === "Moderate" ? 3 : risk === "Low" ? 2 : 1
        })),
        xAxisLabel: "Ward",
        yAxisLabel: "Risk Level"
    }),

    fireIncidents: () => ({
        type: "line",
        title: "Annual Fire Incidents",
        data: Object.entries(disasterData.fires.yearly_summaries || {}).map(([y, d]) => ({ label: y, value: d.total_events || 0 })),
        xAxisLabel: "Year",
        yAxisLabel: "Incidents"
    }),

    fireDeaths: () => ({
        type: "bar",
        title: "Fire Deaths",
        data: Object.entries(disasterData.fires.yearly_summaries || {}).map(([y, d]) => ({ label: y, value: d.total_deaths || 0 })),
        xAxisLabel: "Year",
        yAxisLabel: "Deaths"
    }),

    landslideDeaths: () => ({
        type: "bar",
        title: "Landslide Deaths",
        data: Object.entries(disasterData.landslides.yearly_summaries || {}).map(([y, d]) => ({ label: y, value: d.total_deaths || 0 })),
        xAxisLabel: "Year",
        yAxisLabel: "Deaths"
    }),

    buildingDeaths: () => ({
        type: "bar",
        title: "Building Collapse Deaths",
        data: Object.entries(disasterData.building_collapses.yearly_summaries || {}).map(([y, d]) => ({ label: y, value: d.total_deaths || 0 })),
        xAxisLabel: "Year",
        yAxisLabel: "Deaths"
    }),

    disasterDistribution: () => {
        const sum = (obj) => Object.values(obj || {}).reduce((s, v) => s + (v.total_events || 0), 0);
        const fires = sum(disasterData.fires.yearly_summaries);
        const buildings = sum(disasterData.building_collapses.yearly_summaries);
        const landslides = sum(disasterData.landslides.yearly_summaries);
        const floods = sum(disasterData.floods.yearly_summaries);
        const heat = sum(disasterData.heatwaves.yearly_summaries);
        const cyclones = sum(disasterData.cyclones.yearly_summaries);

        return {
            type: "pie",
            title: "Disaster Type Distribution",
            data: [
                { label: "Fires", value: fires },
                { label: "Building Collapses", value: buildings },
                { label: "Landslides", value: landslides },
                { label: "Floods", value: floods },
                { label: "Heatwaves", value: heat },
                { label: "Cyclones", value: cyclones }
            ]
        };
    }
};

function detectTopic(text) {
    const t = text.toLowerCase();
    if (t.includes("flood")) return "floods";
    if (t.includes("fire")) return "fires";
    if (t.includes("landslide")) return "landslides";
    if (t.includes("building")) return "buildings";
    if (t.includes("heat")) return "heatwaves";
    if (t.includes("cyclone")) return "cyclones";
    if (t.includes("disaster") || t.includes("compare") || t.includes("distribution")) return "comparison";
    return null;
}

function detectMetric(text) {
    const t = text.toLowerCase();
    if (t.match(/\bdeath|deaths|dead\b/)) return "deaths";
    if (t.match(/\bevacuate|evacuation|evacuations\b/)) return "evacuations";
    if (t.match(/\bincident|incidents|cases\b/)) return "incidents";
    if (t.match(/\bward|wards|ward-wise|wardwise\b/)) return "wards";
    if (t.match(/\bdistribut|distribution|compare|comparison\b/)) return "distribution";
    if (t.match(/\btrend|trends|history|annual\b/)) return "trend";
    return null;
}

// Combined deaths across disaster types
chartGenerators.deathsByType = () => {
    const sumDeaths = (obj) => Object.values(obj || {}).reduce((s, v) => s + (v.deaths || v.total_deaths || 0), 0);
    return {
        type: "bar",
        title: "Deaths by Disaster Type (2021-2026)",
        data: [
            { label: "Landslides", value: sumDeaths(disasterData.landslides.yearly_summaries) },
            { label: "Floods", value: sumDeaths(disasterData.floods.yearly_summaries) },
            { label: "Building Collapses", value: sumDeaths(disasterData.building_collapses.yearly_summaries) },
            { label: "Fires", value: sumDeaths(disasterData.fires.yearly_summaries) },
            { label: "Cyclones", value: sumDeaths(disasterData.cyclones.yearly_summaries) },
            { label: "Heatwaves", value: sumDeaths(disasterData.heatwaves.yearly_summaries) }
        ],
        xAxisLabel: "Disaster",
        yAxisLabel: "Deaths"
    };
};

export function getAnswer(userMessage, language = "en") {
    // Preserve existing textual behavior
    const base = answerFromData(userMessage, language);
    const text = typeof base === "string" ? base : base.text;
    const suggestions = (typeof base === "object" && base.suggestions) ? base.suggestions.slice() : [];

    const topic = detectTopic(userMessage);
    const wantCharts = /\b(show|graph|chart|display|visual|plot)\b/i.test(userMessage);
    const graphsOnly = /\b(graphs only|only graphs|graph only|only chart|charts only)\b/i.test(userMessage);
    const metric = detectMetric(userMessage);
    const ward = (function findWardInText() {
        const wards = Object.keys(disasterData.resources.by_ward || {});
        const t = userMessage.toLowerCase();
        for (const w of wards) {
            if (t.includes(w.toLowerCase())) return w;
        }
        return null;
    })();

    // Add helpful chart suggestions when user asks about a known topic
    if (topic === "floods") {
        suggestions.push("Show flood deaths graph", "Show evacuation trends", "Which wards are most at risk?");
    } else if (topic === "fires") {
        suggestions.push("Show fire incidents trend", "Show fire deaths by year");
    } else if (topic === "landslides") {
        suggestions.push("Show landslide deaths graph", "Tell me about landslide hotspots");
    } else if (topic === "buildings") {
        suggestions.push("Show building collapse deaths", "How many dangerous buildings are there?");
    } else if (topic === "comparison") {
        suggestions.push("Show disaster distribution", "Compare deaths by disaster");
    }

    // If user explicitly asked to show charts, generate them for the topic/metric
    if (wantCharts) {
        let charts = null;

        // If metric specified, prioritize metric-specific charts
        if (metric === "deaths") {
            if (topic === "floods") charts = [chartGenerators.floodDeaths()];
            else if (topic === "fires") charts = [chartGenerators.fireDeaths()];
            else if (topic === "landslides") charts = [chartGenerators.landslideDeaths()];
            else if (topic === "buildings") charts = [chartGenerators.buildingDeaths()];
            else charts = [chartGenerators.deathsByType()];
        } else if (metric === "evacuations") {
            if (topic === "floods") charts = [chartGenerators.floodEvacuations()];
        } else if (metric === "incidents") {
            if (topic === "fires") charts = [chartGenerators.fireIncidents()];
        } else if (metric === "wards" || ward) {
            // Ward-specific charts: inundation trend (if flood), and distribution of disasters affecting ward
            if (ward) {
                // Flood inundation trend per year for the ward
                const years = {};
                (disasterData.floods.events || []).forEach(e => {
                    if (!e.date) return;
                    const y = new Date(e.date).getFullYear();
                    const val = e.ward_inundation_percent && (e.ward_inundation_percent[ward] || e.ward_inundation_percent[ward.replace(/\s+/g, " ")]);
                    if (val != null) {
                        years[y] = years[y] || [];
                        years[y].push(val);
                    }
                });

                const inundationData = Object.keys(years).sort().map(y => ({ label: String(y), value: Math.round((years[y].reduce((s, v) => s + v, 0) / years[y].length) * 100) / 100 }));

                const wardDist = (function wardEventCounts() {
                    const types = ["floods", "fires", "landslides", "building_collapses", "heatwaves", "cyclones"];
                    const counts = [];
                    for (const t of types) {
                        const ds = disasterData[t];
                        if (!ds) continue;
                        let c = 0;
                        (ds.events || []).forEach(ev => {
                            const loc = (ev.location || "").toLowerCase();
                            const inLocations = (ev.impacts && ev.impacts.locations || []).some(l => String(l).toLowerCase().includes(ward.toLowerCase()));
                            if (loc.includes(ward.toLowerCase()) || inLocations || (ds.hotspots || []).some(h => String(h).toLowerCase().includes(ward.toLowerCase()))) c += 1;
                        });
                        counts.push({ label: t.replace(/_/g, ' '), value: c });
                    }
                    return counts.filter(x => x.value > 0);
                })();

                const chartsForWard = [];
                if (inundationData.length) chartsForWard.push({ type: 'line', title: `Inundation Trend - ${ward}`, data: inundationData, xAxisLabel: 'Year', yAxisLabel: '%' });
                if (wardDist.length) chartsForWard.push({ type: 'pie', title: `Disaster Events in ${ward}`, data: wardDist });
                if (chartsForWard.length) charts = chartsForWard;
            }
        } else if (metric === "wards") {
            if (topic === "floods") charts = [chartGenerators.floodWardRisk()];
        } else if (metric === "distribution") {
            charts = [chartGenerators.disasterDistribution()];
        } else {
            // No explicit metric: fall back to topic default charts
            if (topic === "floods") charts = [chartGenerators.floodDeaths(), chartGenerators.floodEvacuations(), chartGenerators.floodWardRisk()];
            else if (topic === "fires") charts = [chartGenerators.fireIncidents(), chartGenerators.fireDeaths()];
            else if (topic === "landslides") charts = [chartGenerators.landslideDeaths()];
            else if (topic === "buildings") charts = [chartGenerators.buildingDeaths()];
            else if (topic === "comparison") charts = [chartGenerators.disasterDistribution(), chartGenerators.deathsByType()];
        }

        // If graphsOnly requested, provide concise label text
        const responseText = graphsOnly ? `Charts for ${topic || 'requested data'}` : text;

        return reply(responseText, suggestions, charts);
    }

    // No charts requested — normal conversational response with suggestions
    return reply(text, suggestions, null);
}

export default getAnswer;
