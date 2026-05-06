import os
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

import boto3
from boto3.dynamodb.conditions import Attr

AWS_REGION = os.getenv("AWS_REGION", os.getenv("REGION", "eu-north-1"))
TABLE_NAME = os.getenv("TABLE_NAME", "UnikartItems")
SNS_TOPIC_ARN = os.getenv("SNS_TOPIC_ARN", os.getenv("AWS_SNS_TOPIC_ARN", ""))

dynamodb = boto3.resource("dynamodb", region_name=AWS_REGION)
table = dynamodb.Table(TABLE_NAME)
sns = boto3.client("sns", region_name=AWS_REGION)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def decimal_to_json(value: Any) -> Any:
    if isinstance(value, list):
        return [decimal_to_json(item) for item in value]
    if isinstance(value, dict):
        return {key: decimal_to_json(item) for key, item in value.items()}
    if isinstance(value, Decimal):
        return float(value)
    return value


def create_item(item: dict[str, Any]) -> dict[str, Any]:
    table.put_item(Item=item)

    if SNS_TOPIC_ARN:
        sns.publish(TopicArn=SNS_TOPIC_ARN, Message=f"New item listed: {item['title']}")

    return decimal_to_json(item)


def get_items() -> list[dict[str, Any]]:
    response = table.scan()
    items = response.get("Items", [])

    while "LastEvaluatedKey" in response:
        response = table.scan(ExclusiveStartKey=response["LastEvaluatedKey"])
        items.extend(response.get("Items", []))

    items.sort(key=lambda item: item.get("createdAt", ""), reverse=True)
    return decimal_to_json(items)


def search_items(query: str) -> list[dict[str, Any]]:
    normalized_query = query.strip().lower()
    if not normalized_query:
        return get_items()

    filter_expression = Attr("titleLower").contains(normalized_query) | Attr("descriptionLower").contains(normalized_query)
    response = table.scan(FilterExpression=filter_expression)
    items = response.get("Items", [])

    while "LastEvaluatedKey" in response:
        response = table.scan(ExclusiveStartKey=response["LastEvaluatedKey"], FilterExpression=filter_expression)
        items.extend(response.get("Items", []))

    items.sort(key=lambda item: item.get("createdAt", ""), reverse=True)
    return decimal_to_json(items)
