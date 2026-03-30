import os
import sys
import pandas as pd

                                                        
os.environ["JAVA_HOME"] = r"C:\Program Files\Microsoft\jdk-17.0.18.8-hotspot"
os.environ["PYSPARK_PYTHON"] = sys.executable
os.environ["PYSPARK_DRIVER_PYTHON"] = sys.executable
from pymongo import MongoClient
from pyspark.sql import SparkSession
from pyspark.sql.functions import col, count, desc

                                                                
java_opens = (
    "--add-opens=java.base/java.lang=ALL-UNNAMED "
    "--add-opens=java.base/java.lang.invoke=ALL-UNNAMED "
    "--add-opens=java.base/java.lang.reflect=ALL-UNNAMED "
    "--add-opens=java.base/java.io=ALL-UNNAMED "
    "--add-opens=java.base/java.net=ALL-UNNAMED "
    "--add-opens=java.base/java.nio=ALL-UNNAMED "
    "--add-opens=java.base/java.util=ALL-UNNAMED "
    "--add-opens=java.base/java.util.concurrent=ALL-UNNAMED "
    "--add-opens=java.base/java.util.concurrent.atomic=ALL-UNNAMED "
    "--add-opens=java.base/sun.nio.ch=ALL-UNNAMED "
    "--add-opens=java.base/sun.nio.cs=ALL-UNNAMED "
    "--add-opens=java.base/sun.security.action=ALL-UNNAMED "
    "--add-opens=java.base/sun.util.calendar=ALL-UNNAMED "
    "--add-opens=java.security.jgss/sun.security.krb5=ALL-UNNAMED"
)
os.environ["PYSPARK_SUBMIT_ARGS"] = f'--driver-java-options="{java_opens}" pyspark-shell'

                        
spark = SparkSession.builder    .appName("DistDriveAnalytics")    .master("local[*]")    .config("spark.sql.execution.arrow.pyspark.enabled", "true")    .getOrCreate()

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://mehul:mehul1234@cluster0.cpwddl5.mongodb.net/")
client = MongoClient(MONGO_URI)
db = client.dist_drive_db

def run_analytics():
    print("Running Spark Analytics Job...")
    
                                                        
    cursor = db.access_logs.find({}, {"_id": 0})
    logs = list(cursor)
    
    if not logs:
        print("No access logs found. Skipping analytics.")
        return

    files_cursor = db.files.find({}, {"_id": 0, "file_id": 1, "filename": 1, "owner": 1})
    files_list = list(files_cursor)

    pdf_logs = pd.DataFrame(logs)
    df_logs = spark.createDataFrame(pdf_logs)
    
    if files_list:
        pdf_files = pd.DataFrame(files_list)
        df_files = spark.createDataFrame(pdf_files)
                                                     
        df = df_logs.join(df_files, on="file_id", how="left")
    else:
        df = df_logs.withColumn("filename", lit("Unknown")).withColumn("owner", lit("Unknown"))
        
    df.createOrReplaceTempView("logs")
    
                               
    
                                                               
    global_trending = df.filter(col("action").isin("DOWNLOAD", "VIEW"))                        .groupBy("file_id", "filename", "owner")                        .agg(count("*").alias("access_count"))                        .orderBy(desc("access_count"))                        .limit(5)
    
    global_trending_pd = global_trending.toPandas()
    
                                                             
    user_trending = df.filter(col("action").isin("DOWNLOAD", "VIEW"))                      .groupBy("username", "file_id", "filename", "owner")                      .agg(count("*").alias("access_count"))                      .orderBy(desc("access_count"))                      .limit(10)
                      
    user_trending_pd = user_trending.toPandas()

                                                              
                                 
    db.analytics.delete_many({})
    
    analytics_doc = {
        "global_trending": global_trending_pd.to_dict("records"),
        "user_trending": user_trending_pd.to_dict("records"),
        "updated_at": pd.Timestamp.utcnow().isoformat()
    }
    
    db.analytics.insert_one(analytics_doc)
    print("Analytics updated successfully in MongoDB.")

import time

if __name__ == "__main__":
    print("Starting DistDrive Apache Spark Analytics Daemon...")
    try:
        while True:
            run_analytics()
            print("Sleeping for 30 seconds before next analytics cycle...")
            time.sleep(30)
    except KeyboardInterrupt:
        print("Stopping Analytics Daemon...")
    finally:
        spark.stop()
