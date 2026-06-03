'use server';
/**
 * @fileOverview An AI agent that analyzes supply chain bottlenecks and proposes actionable infrastructure upgrades.
 *
 * - aiBottleneckRecommendations - A function that handles the AI recommendation process for bottlenecks.
 * - BottleneckInfoInput - The input type for the aiBottleneckRecommendations function.
 * - RecommendationOutput - The return type for the aiBottleneckRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BottleneckInfoInputSchema = z.object({
  bottleneckId: z
    .string()
    .describe('A unique identifier for the identified bottleneck.'),
  routeDetails: z
    .object({
      fromNode: z.string().describe('The name of the starting node of the bottleneck route.'),
      toNode: z.string().describe('The name of the ending node of the bottleneck route.'),
      currentCapacity: z
        .number()
        .describe('The current capacity of the bottleneck transportation route.'),
      currentUtilization: z
        .number()
        .describe('The current utilization percentage of the bottleneck route (0-1).'),
      type: z.string().describe('The type of the transportation route (e.g., road, rail, air).'),
    })
    .describe('Detailed information about the bottleneck transportation route.'),
  connectedNodes: z
    .array(
      z.object({
        nodeName: z.string().describe('The name of the connected node.'),
        nodeType: z
          .string()
          .describe('The type of the connected node (e.g., Factory, Warehouse, Distribution Center).'),
        capacity: z.number().optional().describe('The capacity of the connected node, if applicable.'),
        utilization: z.number().optional().describe('The utilization percentage of the connected node, if applicable (0-1).'),
      })
    )
    .describe('Information about nodes directly connected to the bottleneck route.'),
  networkThroughputBefore: z
    .number()
    .describe('The overall network throughput before the bottleneck was identified.'),
  impactDescription: z
    .string()
    .describe('A brief natural language description of the bottleneck\'s current impact on the network.'),
});
export type BottleneckInfoInput = z.infer<typeof BottleneckInfoInputSchema>;

const RecommendationOutputSchema = z.object({
  recommendations: z
    .array(
      z.object({
        upgradeType: z
          .enum(['add_route', 'increase_capacity_node', 'increase_capacity_route'])
          .describe('The type of infrastructure upgrade being recommended.'),
        description: z
          .string()
          .describe('A natural language description of the proposed infrastructure upgrade.'),
        expectedImpact: z
          .string()
          .describe(
            'A natural language explanation of the expected impact on network throughput or efficiency (e.g., "increases network throughput by 15%").'
          ),
        impactPercentage: z
          .number()
          .describe('Estimated percentage increase in overall network throughput due to this upgrade (e.g., 0.15 for 15% increase).'),
        targetEntity: z
          .string()
          .describe('The specific route or node to which the upgrade applies (e.g., "Warehouse A", "Route A-B").'),
      })
    )
    .describe('An array of actionable infrastructure upgrade recommendations.'),
});
export type RecommendationOutput = z.infer<typeof RecommendationOutputSchema>;

export async function aiBottleneckRecommendations(
  input: BottleneckInfoInput
): Promise<RecommendationOutput> {
  return aiBottleneckRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'bottleneckRecommendationPrompt',
  input: {schema: BottleneckInfoInputSchema},
  output: {schema: RecommendationOutputSchema},
  prompt: `You are an expert supply chain analyst and network optimization specialist. Your task is to analyze an identified bottleneck in a supply chain network and propose specific, actionable infrastructure upgrades to mitigate the bottleneck and improve overall network efficiency.

Analyze the following bottleneck information:

Bottleneck ID: {{{bottleneckId}}}
Route Details:
  From Node: {{{routeDetails.fromNode}}}
  To Node: {{{routeDetails.toNode}}}
  Current Capacity: {{{routeDetails.currentCapacity}}}
  Current Utilization: {{{routeDetails.currentUtilization}}}
  Route Type: {{{routeDetails.type}}}

Connected Nodes:
{{#each connectedNodes}}
- Node Name: {{{nodeName}}}
  Node Type: {{{nodeType}}}
  {{#if capacity}}Capacity: {{{capacity}}}{{/if}}
  {{#if utilization}}Utilization: {{{utilization}}}{{/if}}
{{/each}}

Network Throughput Before Bottleneck: {{{networkThroughputBefore}}}
Impact Description: {{{impactDescription}}}

Based on this analysis, provide 1-3 distinct recommendations for infrastructure upgrades. Each recommendation should include:
- The type of upgrade (add_route, increase_capacity_node, increase_capacity_route).
- A clear, concise description of the proposed upgrade.
- An explanation of the expected impact on network throughput or efficiency.
- An estimated percentage increase in overall network throughput (as a decimal, e.g., 0.15 for 15%).
- The specific route or node targeted by the upgrade.

Focus on practical and impactful changes. Consider:
- Increasing capacity of the bottleneck route.
- Adding alternative routes.
- Increasing capacity of highly utilized connected nodes (e.g., warehouses, factories).`,
});

const aiBottleneckRecommendationsFlow = ai.defineFlow(
  {
    name: 'aiBottleneckRecommendationsFlow',
    inputSchema: BottleneckInfoInputSchema,
    outputSchema: RecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate bottleneck recommendations.');
    }
    return output;
  }
);
