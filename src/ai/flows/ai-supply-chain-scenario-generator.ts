'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating a plausible supply chain network topology
 * based on a natural language description.
 *
 * - generateSupplyChainScenario - A function that generates a supply chain scenario.
 * - AISupplyChainScenarioGeneratorInput - The input type for the generateSupplyChainScenario function.
 * - AISupplyChainScenarioGeneratorOutput - The return type for the generateSupplyChainScenario function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AISupplyChainScenarioGeneratorInputSchema = z.object({
  scenarioDescription: z
    .string()
    .describe('A natural language description of the hypothetical supply chain scenario.'),
});
export type AISupplyChainScenarioGeneratorInput = z.infer<
  typeof AISupplyChainScenarioGeneratorInputSchema
>;

const AISupplyChainScenarioGeneratorOutputSchema = z.object({
  nodes: z
    .array(
      z.object({
        id: z.string().describe('Unique identifier for the node.'),
        type: z
          .enum([
            'Supplier',
            'Factory',
            'Warehouse',
            'Distribution Center',
            'Retail Store',
          ])
          .describe('The type of the supply chain node.'),
        name: z.string().describe('A descriptive name for the node.'),
      })
    )
    .describe('A list of nodes in the supply chain graph.'),
  edges: z
    .array(
      z.object({
        id: z.string().describe('Unique identifier for the edge/route.'),
        source: z.string().describe('The ID of the source node.'),
        target: z.string().describe('The ID of the target node.'),
        deliveryTime: z.number().describe('Estimated delivery time along this route in hours.'),
        distance: z.number().describe('Distance of the route in kilometers.'),
        transportationCost: z.number().describe('Cost per unit of goods transported along this route.'),
        capacity: z.number().describe('Maximum throughput capacity of the route per day (e.g., units of goods).'),
      })
    )
    .describe('A list of transportation routes (edges) connecting the nodes.'),
});
export type AISupplyChainScenarioGeneratorOutput = z.infer<
  typeof AISupplyChainScenarioGeneratorOutputSchema
>;

export async function generateSupplyChainScenario(
  input: AISupplyChainScenarioGeneratorInput
): Promise<AISupplyChainScenarioGeneratorOutput> {
  return aISupplyChainScenarioGeneratorFlow(input);
}

const scenarioGeneratorPrompt = ai.definePrompt({
  name: 'supplyChainScenarioGeneratorPrompt',
  input: { schema: AISupplyChainScenarioGeneratorInputSchema },
  output: { schema: AISupplyChainScenarioGeneratorOutputSchema },
  prompt: `You are an expert supply chain network designer. Your task is to create a plausible initial supply chain network topology based on a given natural language description.

Generate a JSON output that includes a list of 'nodes' and 'edges'.

Nodes should represent 'Supplier', 'Factory', 'Warehouse', 'Distribution Center', or 'Retail Store'. Each node needs a unique 'id', its 'type', and a 'name'.

Edges should represent transportation routes between nodes. Each edge needs a unique 'id', 'source' (node ID), 'target' (node ID), 'deliveryTime' (in hours), 'distance' (in kilometers), 'transportationCost' (cost per unit), and 'capacity' (maximum units per day).

Ensure that the network topology is reasonable and reflects the scenario described. Consider logical connections and capacities that would make sense in a real-world supply chain.

Scenario Description: {{{scenarioDescription}}}`, 
});

const aISupplyChainScenarioGeneratorFlow = ai.defineFlow(
  {
    name: 'aISupplyChainScenarioGeneratorFlow',
    inputSchema: AISupplyChainScenarioGeneratorInputSchema,
    outputSchema: AISupplyChainScenarioGeneratorOutputSchema,
  },
  async (input) => {
    const {output} = await scenarioGeneratorPrompt(input);
    return output!;
  }
);
