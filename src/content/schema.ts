import type { DesafioEx } from '../formats/desafio/schema.ts';
import type { ExemploEx } from '../formats/exemplo/schema.ts';
import type { LacunaEx } from '../formats/lacuna/schema.ts';
import type { QuizEx } from '../formats/quiz/schema.ts';
import type { SaidaEx } from '../formats/saida/schema.ts';
import type { TelaEx } from '../formats/tela/schema.ts';

export type Nivel = 1 | 2 | 3;

export interface Ref { t: string; u: string; busca?: string }

export interface Apoio {
  nivel: Nivel;
  refs: Ref[];
  contexto?: string;
  dicas?: string[];
}

export type ExerciseBody = ExemploEx | QuizEx | LacunaEx | SaidaEx | DesafioEx | TelaEx;
export type ExerciseType = ExerciseBody['type'];
export type Exercise = ExerciseBody & Apoio;
export type LegacyExercise = ExerciseBody & Partial<Apoio>;

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  theory: string;
  exercises: Exercise[];
  refs: Ref[];
  opcional?: boolean;
}

export interface Project {
  id: string;
  title: string;
  brief: string;
  starter?: string;
  requirements: string[];
  stretch?: string[];
}

export type TecSlug = 'node' | 'js' | 'ts' | 'css' | 'react' | 'tailwind' | 'testes' | 'next';

export interface WrittenModule {
  id: string;
  num: number;
  tecnologia: TecSlug;
  title: string;
  summary: string;
  goals: string[];
  lessons: Lesson[];
  project?: Project;
  opcional?: boolean;
  planned?: false;
}

export interface PlannedModule {
  id: string;
  num: number;
  tecnologia: TecSlug;
  title: string;
  summary: string;
  topics: string[];
  project?: { title: string; brief: string };
  opcional?: boolean;
  planned: true;
}

export type Module = WrittenModule | PlannedModule;

export interface LegacyLesson extends Omit<Lesson, 'exercises' | 'refs'> {
  exercises: LegacyExercise[];
  refs?: Ref[];
}

export interface LegacyModule extends Omit<WrittenModule, 'lessons'> {
  lessons: LegacyLesson[];
}

export interface Tecnologia { slug: TecSlug; nome: string; cor: string; fontes: string[] }

export interface Etapa {
  num: number;
  titulo: string;
  foco: string;
  objetivos: string[];
  modulos: string[];
  projeto?: { title: string; brief: string };
}

export interface Conteudo { tecnologias: Tecnologia[]; etapas: Etapa[]; modulos: Module[] }
