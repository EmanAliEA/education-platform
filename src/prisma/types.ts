// src/prisma/types.ts
import type { FieldInputTypes, FieldOutputTypes } from './contract.d.js';
import { db } from './db.js';

type PublicModels = FieldOutputTypes['public'];
type PublicInputs = FieldInputTypes['public'];

// Any model's full shape: PrismaModel<'User'>
export type PrismaModel<M extends keyof PublicModels> = PublicModels[M];

// Any single field's type: PrismaField<'User', 'role'>
export type PrismaField<
  M extends keyof PublicModels,
  F extends keyof PublicModels[M],
> = PublicModels[M][F];

// Any model's input shape: PrismaInput<'User'>
export type PrismaInput<M extends keyof PublicInputs> = PublicInputs[M];

// Runtime enum (for @IsEnum in DTOs) + TypeScript type
export const UserRole = db.enums.public.Role.members;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];