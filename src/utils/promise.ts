const processBatch = async <T>(
  items: T[],
  batchSize: number,
  task: (item: T) => Promise<unknown>,
  index: number,
): Promise<void> => {
  if (index >= items.length) {
    return;
  }

  const batch = items.slice(index, index + batchSize);
  await Promise.allSettled(batch.map(task));
  await processBatch(items, batchSize, task, index + batchSize);
};

export const runInBatches = async <T>(
  items: T[],
  batchSize: number,
  task: (item: T) => Promise<unknown>,
): Promise<void> => processBatch(items, batchSize, task, 0);
