import React from "react";
import {
  SiArgo,
  SiCelery,
  SiCloudflareworkers,
  SiCplusplus,
  SiDjango,
  SiDocker,
  SiFastapi,
  SiFlask,
  SiGo,
  SiGrafana,
  SiJavascript,
  SiJenkins,
  SiKubernetes,
  SiLanggraph,
  SiLinux,
  SiModelcontextprotocol,
  SiMongodb,
  SiNextdotjs,
  SiOwasp,
  SiPostgresql,
  SiPrometheus,
  SiPython,
  SiRedis,
  SiTypescript
} from "react-icons/si";
import {FaAws} from "react-icons/fa6";
import {VscAzure} from "react-icons/vsc";
import {BookOpenCheck, Cpu, DatabaseZap, FileCode2, Gauge} from "lucide-react";

const TECH_MAP = {
  "Python 3": {Icon: SiPython, color: "#3776AB", short: "Python 3"},
  Go: {Icon: SiGo, color: "#00ADD8", short: "Go"},
  JavaScript: {Icon: SiJavascript, color: "#EAB308", short: "JS"},
  TypeScript: {Icon: SiTypescript, color: "#3178C6", short: "TS"},
  "C / C++": {Icon: SiCplusplus, color: "#00599C", short: "C / C++"},
  "Linux / Bash": {Icon: SiLinux, color: "#D97706", short: "Linux"},
  Protobuf: {Icon: FileCode2, color: "#4285F4", short: "Protobuf"},
  RAG: {Icon: BookOpenCheck, color: "#0D9488", short: "RAG"},
  LangGraph: {Icon: SiLanggraph, color: "#10B981", short: "LangGraph"},
  "MCP Servers": {
    Icon: SiModelcontextprotocol,
    color: "#6C63FF",
    short: "MCP"
  },
  RAGAS: {Icon: Gauge, color: "#8B5CF6", short: "RAGAS"},
  "Azure AI Foundry": {Icon: VscAzure, color: "#0078D4", short: "AI Foundry"},
  "Inference Optimization": {Icon: Cpu, color: "#F59E0B", short: "Inference"},
  "Django / DRF": {Icon: SiDjango, color: "#2BA977", short: "Django"},
  FastAPI: {Icon: SiFastapi, color: "#009688", short: "FastAPI"},
  Flask: {Icon: SiFlask, mono: true, short: "Flask"},
  "Next.js": {Icon: SiNextdotjs, mono: true, short: "Next.js"},
  PostgreSQL: {Icon: SiPostgresql, color: "#4169E1", short: "Postgres"},
  sqlc: {Icon: DatabaseZap, color: "#2563EB", short: "sqlc"},
  Redis: {Icon: SiRedis, color: "#DC382D", short: "Redis"},
  Celery: {Icon: SiCelery, color: "#37814A", short: "Celery"},
  MongoDB: {Icon: SiMongodb, color: "#47A248", short: "MongoDB"},
  Azure: {Icon: VscAzure, color: "#0078D4", short: "Azure"},
  AWS: {Icon: FaAws, color: "#FF9900", short: "AWS"},
  "Cloudflare Workers": {
    Icon: SiCloudflareworkers,
    color: "#F38020",
    short: "CF Workers"
  },
  Docker: {Icon: SiDocker, color: "#2496ED", short: "Docker"},
  Kubernetes: {Icon: SiKubernetes, color: "#326CE5", short: "K8s"},
  Jenkins: {Icon: SiJenkins, color: "#D24939", short: "Jenkins"},
  "Argo CD": {Icon: SiArgo, color: "#EF7B4D", short: "Argo CD"},
  Prometheus: {Icon: SiPrometheus, color: "#E6522C", short: "Prometheus"},
  Grafana: {Icon: SiGrafana, color: "#F46800", short: "Grafana"},
  OWASP: {Icon: SiOwasp, mono: true, short: "OWASP"}
};

export function getTechShortLabel(name) {
  return TECH_MAP[name]?.short || name;
}

export default function TechIcon({name, size = 22}) {
  const entry = TECH_MAP[name];
  if (!entry) return <FileCode2 size={size} aria-hidden="true" />;
  const {Icon, color, mono} = entry;
  return (
    <Icon
      size={size}
      aria-hidden="true"
      className={mono ? "is-monochrome-brand" : undefined}
      style={mono ? undefined : {color}}
    />
  );
}
