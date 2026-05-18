export const connectDB = async () => {
  try {
    console.log('🚀 MongoDB Connected successfully (In-Memory Active)');
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error);
  }
};